const Y = require('yjs');
const syncProtocol = require('y-protocols/dist/sync.cjs');
const awarenessProtocol = require('y-protocols/dist/awareness.cjs');
const encoding = require('lib0/dist/encoding.cjs');
const decoding = require('lib0/dist/decoding.cjs');
const map = require('lib0/dist/map.cjs');

const docs = new Map();

const getDoc = (roomname, gc = true) => {
  return map.setIfUndefined(docs, roomname, () => {
    const doc = new Y.Doc({ gc });
    doc.conns = new Map();
    doc.awareness = new awarenessProtocol.Awareness(doc);
    doc.awareness.setLocalState(null);
    return doc;
  });
};

const messageSync = 0;
const messageAwareness = 1;

const setupWSConnection = (conn, req, { docName = req.url.slice(1).split('?')[0], gc = true } = {}) => {
  conn.binaryType = 'arraybuffer';
  
  console.log('Incoming connection URL:', req.url);

  // Robust docName parsing
  // 1. Remove leading slash if present (req.url usually starts with /)
  if (docName.startsWith('/')) {
      docName = docName.slice(1);
  }
  
  // 2. Remove 'collaboration/' prefix if present
  if (docName.startsWith('collaboration/')) {
      docName = docName.replace('collaboration/', '');
  }
  
  // 3. Remove trailing slash if present
  if (docName.endsWith('/')) {
      docName = docName.slice(0, -1);
  }
  
  // Decode URI component to handle special characters in file paths
  try {
      docName = decodeURIComponent(docName);
  } catch (e) {
      console.error('Failed to decode docName:', docName);
  }

  console.log('Resolved Room Name:', docName);

  const doc = getDoc(docName, gc);
  doc.conns.set(conn, new Set());
  
  // Listen to sync changes
  const onUpdate = (update, origin, doc) => {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, messageSync);
    syncProtocol.writeUpdate(encoder, update);
    const message = encoding.toUint8Array(encoder);
    doc.conns.forEach((_, c) => {
      if (c !== conn && c.readyState === 1) { // 1 = OPEN
        c.send(message);
      }
    });
  };
  
  doc.on('update', onUpdate);

  // Listen to awareness changes
  const onAwarenessUpdate = ({ added, updated, removed }, origin) => {
    const changedClients = added.concat(updated).concat(removed);
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, messageAwareness);
    awarenessProtocol.writeAwarenessUpdate(encoder, doc.awareness, changedClients);
    const message = encoding.toUint8Array(encoder);
    doc.conns.forEach((_, c) => {
      if (c.readyState === 1) {
        c.send(message);
      }
    });
  };
  
  doc.awareness.on('update', onAwarenessUpdate);

  conn.on('message', (message) => {
    try {
      const encoder = encoding.createEncoder();
      const decoder = decoding.createDecoder(new Uint8Array(message));
      const messageType = decoding.readVarUint(decoder);
      
      switch (messageType) {
        case messageSync:
          encoding.writeVarUint(encoder, messageSync);
          syncProtocol.readSyncMessage(decoder, encoder, doc, null);
          if (encoding.length(encoder) > 1) {
            conn.send(encoding.toUint8Array(encoder));
          }
          break;
        case messageAwareness:
          awarenessProtocol.applyAwarenessUpdate(doc.awareness, decoding.readVarUint8Array(decoder), conn);
          break;
      }
    } catch (err) {
      console.error(err);
      doc.emit('error', [err]);
    }
  });

  conn.on('close', () => {
    doc.conns.delete(conn);
    if (doc.conns.size === 0) {
      // persistence logic would go here
      docs.delete(docName);
    }
    doc.off('update', onUpdate);
    doc.awareness.off('update', onAwarenessUpdate);
  });

  // Start sync
  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, messageSync);
  syncProtocol.writeSyncStep1(encoder, doc);
  conn.send(encoding.toUint8Array(encoder));
  
  // Start awareness
  if (doc.awareness.states.size > 0) {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, messageAwareness);
    awarenessProtocol.writeAwarenessUpdate(encoder, doc.awareness, Array.from(doc.awareness.states.keys()));
    conn.send(encoding.toUint8Array(encoder));
  }
};

module.exports = { setupWSConnection };
