const WebSocket = require('ws');
const server = new WebSocket.Server({ port: process.env.PORT || 3000 });
const rooms = {};

server.on('connection', (socket) => {
  socket.on('message', (msg) => {
    const data = JSON.parse(msg);
    if (data.type === 'join') {
      const { roomId } = data;
      if (!rooms[roomId]) rooms[roomId] = [];
      rooms[roomId].push(socket);
      socket.roomId = roomId;
      if (rooms[roomId].length === 2) {
        rooms[roomId].forEach(s => s.send(JSON.stringify({ type: 'ready' })));
      }
    } else if (data.type === 'signal') {
      const room = rooms[socket.roomId];
      if (room) {
        room.filter(s => s !== socket).forEach(s => s.send(JSON.stringify({ type: 'signal', data: data.data })));
      }
    }
  });
  socket.on('close', () => {
    if (rooms[socket.roomId]) {
      rooms[socket.roomId] = rooms[socket.roomId].filter(s => s !== socket);
    }
  });
});