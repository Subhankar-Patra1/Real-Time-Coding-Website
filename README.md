# 🌊 CodeFlow - Real-Time Collaborative IDE

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/frontend-React-61DAFB.svg?logo=react)
![Node.js](https://img.shields.io/badge/backend-Node.js-339933.svg?logo=node.js)
![Socket.io](https://img.shields.io/badge/realtime-Socket.io-010101.svg?logo=socket.io)
![Yjs](https://img.shields.io/badge/collaboration-Yjs-orange.svg)

**CodeFlow** is a powerful, browser-based Integrated Development Environment (IDE) designed for seamless real-time collaboration. Whether you're pair programming, teaching a class, or working on a team project, CodeFlow keeps everyone in sync with zero latency.

---

## 🚀 Features

### 🤝 Real-Time Collaboration
*   **Live Editing:** See your teammates' cursors and edits in real-time as they type. Powered by **Yjs** CRDTs for conflict-free synchronization.
*   **Presence System:** Instantly see who is online in the room.
*   **Admin Controls:** The room creator is automatically assigned **Admin** status (👑), giving them unique distinction in the workspace.

### 💻 Full-Featured IDE
*   **File System:** Create, rename, delete, and organize files and folders just like a desktop IDE.
*   **Smart Editor:** Built on **Monaco Editor** (the core of VS Code), featuring syntax highlighting, intellisense, and minimap for 40+ languages.
*   **Integrated Terminal:** Execute commands directly on the server using the built-in terminal. Run Node.js scripts, compile code, or manage files via CLI.
*   **Live Preview:** Instantly preview HTML/CSS/JS projects in a side-by-side pane.

### 🎨 UI/UX
*   **Modern Interface:** A clean, responsive design built with **Tailwind CSS**.
*   **Dark/Light Mode:** Toggle between themes to suit your lighting conditions.
*   **Room Management:** Easily create new rooms with unique IDs or join existing ones via code.

---

## 🛠️ Tech Stack

*   **Frontend:** React, Vite, TypeScript, Tailwind CSS, Lucide Icons
*   **Backend:** Node.js, Express
*   **Real-Time Engine:** Socket.io (File operations), `ws` + Yjs (Text collaboration & Awareness)
*   **State Management:** Zustand
*   **Editor:** Monaco Editor

---

## 🏁 Getting Started

Follow these steps to set up CodeFlow locally.

### Prerequisites
*   Node.js (v14 or higher)
*   npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/Subhankar-Patra1/Real-Time-Coding-Website.git
    cd Real-Time-Coding-Website
    ```

2.  **Install Dependencies**
    
    Install packages for both the frontend and the backend server.
    ```bash
    # Install root dependencies
    npm install

    # Install server dependencies
    cd server
    npm install
    cd ..
    ```

### Running the Application

You need to run both the frontend and the backend concurrently.

1.  **Start the Backend Server**
    ```bash
    cd server
    npm start
    ```
    *The server will run on `http://localhost:3001`*

2.  **Start the Frontend Client** (in a new terminal)
    ```bash
    npm run dev
    ```
    *The client will run on `http://localhost:5173`*

3.  **Open your browser** and navigate to the client URL. Create a room and start coding!

---

## 📂 Project Structure

```
Web_IDE_codeflow/
├── components/          # React UI Components
│   ├── coding-room/     # IDE specific components (Editor, Sidebar, Terminal)
│   └── LandingPage.tsx  # Entry point UI
├── server/              # Backend Node.js Server
│   ├── user-workspace/  # Virtual file system storage
│   ├── index.js         # Express & Socket.io entry
│   └── yjs-handler.js   # Yjs WebSocket logic
├── store/               # Zustand state management
├── utils/               # Helper functions
└── App.tsx              # Main Application Logic
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
