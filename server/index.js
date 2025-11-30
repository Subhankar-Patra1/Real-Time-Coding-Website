const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const os = require('os');
const path = require('path');
const fs = require('fs').promises;
const { spawn } = require('child_process');
const chokidar = require('chokidar');
const { WebSocketServer } = require('ws');
const { setupWSConnection } = require('./yjs-handler');

const app = express();
app.use(cors());
app.use(express.json());

const WORKSPACE_DIR = path.join(__dirname, 'user-workspace');

// Ensure workspace directory exists
(async () => {
  try {
    await fs.access(WORKSPACE_DIR);
  } catch {
    console.log('Creating workspace directory...');
    await fs.mkdir(WORKSPACE_DIR, { recursive: true });
  }
})();

// Serve static files for preview with no-cache headers
app.use('/preview', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  res.set('Surrogate-Control', 'no-store');
  next();
}, express.static(WORKSPACE_DIR));

// Helper to recursively read directory
async function getFileTree(dir) {
  const dirents = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(dirents.map(async (dirent) => {
    const res = path.resolve(dir, dirent.name);
    if (dirent.isDirectory()) {
      return {
        id: res,
        name: dirent.name,
        type: 'folder',
        children: await getFileTree(res),
        isOpen: false
      };
    } else {
      return {
        id: res,
        name: dirent.name,
        type: 'file'
      };
    }
  }));
  return files;
}

// API: Get File Tree
app.get('/files', async (req, res) => {
  try {
    const tree = await getFileTree(WORKSPACE_DIR);
    res.json(tree);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: Read File Content
app.get('/files/content', async (req, res) => {
  const filePath = req.query.path;
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    res.json({ content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: Save File Content
app.post('/files/save', async (req, res) => {
  const { path: filePath, content } = req.body;
  try {
    await fs.writeFile(filePath, content);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: Create File/Folder
app.post('/files/create', async (req, res) => {
  const { type, name, parentId } = req.body;
  const parentPath = parentId || WORKSPACE_DIR;
  const newPath = path.join(parentPath, name);
  
  try {
    if (type === 'folder') {
      await fs.mkdir(newPath);
    } else {
      await fs.writeFile(newPath, '');
    }
    res.json({ id: newPath });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: Delete File/Folder
app.post('/files/delete', async (req, res) => {
  const { id } = req.body;
  try {
    await fs.rm(id, { recursive: true, force: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// API: Rename File/Folder
app.post('/files/rename', async (req, res) => {
  const { id, newName } = req.body;
  const newPath = path.join(path.dirname(id), newName);
  try {
    await fs.rename(id, newPath);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const server = http.createServer(app);

// Yjs Websocket Server
const wss = new WebSocketServer({ noServer: true });

wss.on('connection', (ws, req) => {
  setupWSConnection(ws, req);
});

server.on('upgrade', (request, socket, head) => {
  // Handle Yjs websockets on the /collaboration path
  // The client will connect to ws://localhost:3001/collaboration/room-name
  if (request.url.startsWith('/collaboration')) {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  }
});

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// File Watcher
const watcher = chokidar.watch(WORKSPACE_DIR, {
  ignored: /(^|[\/\\])\../, // ignore dotfiles
  persistent: true,
  ignoreInitial: true
});

watcher
  .on('add', path => io.emit('file:refresh'))
  .on('change', path => io.emit('file:refresh'))
  .on('unlink', path => io.emit('file:refresh'))
  .on('addDir', path => io.emit('file:refresh'))
  .on('unlinkDir', path => io.emit('file:refresh'));

const shell = os.platform() === 'win32' ? 'powershell.exe' : 'bash';

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Use standard child_process spawn as fallback for node-pty
  // This won't support full TTY features (colors, cursor movement) perfectly
  // but works without native build tools.
  console.log('Spawning terminal for client:', socket.id);
  const terminal = spawn(shell, [], {
    cwd: WORKSPACE_DIR, // Start in the workspace directory
    env: process.env,
    shell: true
  });

  terminal.on('error', (err) => {
    console.error('Terminal spawn error:', err);
  });

  terminal.stdout.on('data', (data) => {
    socket.emit('terminal:data', data.toString());
  });

  terminal.stderr.on('data', (data) => {
    socket.emit('terminal:data', data.toString());
  });

  socket.on('terminal:write', (data) => {
    terminal.stdin.write(data);
  });

  // --- Real-time Collaboration Events ---

  // Handle code changes
  socket.on('code:change', ({ fileId, content }) => {
    // Broadcast to all other clients (excluding sender)
    socket.broadcast.emit('code:update', { fileId, content });
  });

  // Handle cursor movements (optional, for future UI)
  socket.on('cursor:move', ({ fileId, position, userName }) => {
    socket.broadcast.emit('cursor:update', { fileId, position, userName, userId: socket.id });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    terminal.kill();
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
