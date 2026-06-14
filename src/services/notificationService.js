const notifyVolunteer = (io, volunteerId, message) => {
  console.log(`[NOTIFICATION] To: ${volunteerId}, Message: ${message}`);
  if (io) {
    io.to(volunteerId).emit('notification', { message });
  }
};

const broadcastToZone = (io, zone, message) => {
  console.log(`[ZONE BROADCAST] Zone: ${zone}, Message: ${message}`);
  if (io) {
    io.emit(`zone_${zone}`, { message });
  }
};

module.exports = {
  notifyVolunteer,
  broadcastToZone,
};
