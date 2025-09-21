const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end("Socket.IO server running");
});

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

// Store users: { username: { socketId, online } }
let users = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins with username
  socket.on("join", (username) => {
    users[username] = { socketId: socket.id, online: true };
    io.emit("allUsers", users);
  });

  // Handle messages
  socket.on("chatMessage", (msg) => {
    io.emit("chatMessage", msg);
  });

  // Disconnect
  socket.on("disconnect", () => {
    // mark user as offline
    for (let username in users) {
      if (users[username].socketId === socket.id) {
        users[username].online = false;
      }
    }
    io.emit("allUsers", users);
  });
});

server.listen(3000, () => console.log("Server running on http://localhost:3000"));
