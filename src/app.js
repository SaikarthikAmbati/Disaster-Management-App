const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const incidentRoutes = require('./routes/incidents');
const resourceRoutes = require('./routes/resources');
const assignmentRoutes = require('./routes/assignments');
const messageRoutes = require('./routes/messages');
const smsRoutes = require('./routes/sms');
const analyticsRoutes = require('./routes/analytics');
const syncRoutes = require('./routes/sync');

const errorHandler = require('./middleware/errorHandler');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());

// Logging middleware
app.use(morgan('combined'));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'DisasterLink API is running',
    health: '/api/health',
    endpoints: {
      auth: '/api/auth',
      incidents: '/api/incidents',
      resources: '/api/resources',
      assignments: '/api/assignments',
      messages: '/api/messages',
      sms: '/api/sms',
      analytics: '/api/analytics',
      sync: '/api/sync',
    },
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/sms', smsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/sync', syncRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'DisasterLink API is running' });
});

// Socket.io integration (will be attached in server.js)
const attachSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] User connected: ${socket.id}`);

    socket.on('join_zone', (zone) => {
      socket.join(`zone_${zone}`);
      console.log(`[Socket] User joined zone: ${zone}`);
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.id}`);
    });
  });

  // Attach io to middleware for use in routes
  app.use((req, res, next) => {
    req.io = io;
    next();
  });

  return io;
};

// Error handling middleware
app.use(errorHandler);

module.exports = {
  app,
  attachSocket,
};
