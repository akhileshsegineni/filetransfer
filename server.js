const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public")); // serve files inside public/

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("send-file", (data) => {
    console.log(`File packet from ${socket.id}: ${data.fileName}, packet ${data.index + 1}/${data.total}`);
    socket.broadcast.emit("receive-file", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
