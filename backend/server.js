// backend/server.js - UPDATED PASSPORT IMPORT
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const passportConfig = require('./config/passport'); // Import config object
const passport = passportConfig.passport; // Extract passport instance
const session = require('express-session');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const statsRoutes = require('./routes/statsRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

// Initialize Express
const app = express();

// ==================== FIX 1: UNIVERSAL CORS CONFIGURATION ====================
app.use((req, res, next) => {
  // Allow ALL localhost ports and IPs
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://127.0.0.1:5175'
  ];
  
  const origin = req.headers.origin;
  
  if (allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else if (origin && origin.includes('localhost')) {
    // Allow any localhost port
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Also keep cors package for additional safety
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Allow all localhost ports
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// ==================== STEP 2: DEBUG MIDDLEWARE ====================
app.use((req, res, next) => {
  console.log(`\n📨 ${new Date().toLocaleTimeString()} ${req.method} ${req.url}`);
  console.log('📤 Origin:', req.headers.origin || 'No origin');
  console.log('🔑 Content-Type:', req.headers['content-type'] || 'Missing');
  
  // Log request body for POST/PUT requests
  if ((req.method === 'POST' || req.method === 'PUT') && req.body) {
    console.log('📦 Request Body:', req.body.email ? 
      `{email: "${req.body.email}", name: "${req.body.name || 'No name'}"}` : 
      JSON.stringify(req.body).substring(0, 100));
  }
  
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session for Passport
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    console.log('📊 Database:', mongoose.connection.name);
  })
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
  });

// ==================== FIX 3: DYNAMIC PORT DETECTION ====================
let currentFrontendPort = 5174; // Default

// Endpoint to register frontend port
app.post('/api/register-port', (req, res) => {
  if (req.body.port) {
    currentFrontendPort = req.body.port;
    console.log(`📱 Frontend registered on port: ${currentFrontendPort}`);
  }
  res.json({ 
    registered: true, 
    port: currentFrontendPort,
    backend: 'http://localhost:5000' 
  });
});

// Get current frontend port
app.get('/api/get-frontend-port', (req, res) => {
  res.json({ 
    port: currentFrontendPort, 
    backend: 'http://localhost:5000',
    allowedPorts: [5173, 5174, 5175]
  });
});

// Test endpoints
app.get('/api/test-connection', (req, res) => {
  res.json({ 
    status: '✅ BACKEND IS WORKING!',
    timestamp: new Date().toISOString(),
    requestOrigin: req.headers.origin || 'No origin',
    frontendPort: currentFrontendPort,
    cors: 'All localhost ports allowed'
  });
});

app.post('/api/test-post', (req, res) => {
  console.log('🧪 Test POST received');
  res.json({
    success: true,
    message: 'POST request received successfully!',
    data: req.body,
    frontendPort: currentFrontendPort
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    server: 'Running on port 5000',
    frontendPort: currentFrontendPort,
    cors: 'Universal (all localhost ports)',
    time: new Date().toLocaleTimeString()
  });
});

// ==================== TEST SIGNUP ENDPOINT ====================
app.post('/api/test-signup', (req, res) => {
  console.log('🧪 TEST SIGNUP:', req.body.email);
  
  const jwt = require('jsonwebtoken');
  const token = jwt.sign({ 
    id: 'test_' + Date.now(),
    email: req.body.email 
  }, process.env.JWT_SECRET || 'test_secret', { expiresIn: '30d' });
  
  res.json({
    _id: 'test_user_' + Date.now(),
    name: req.body.name || 'Test User',
    email: req.body.email || 'test@example.com',
    token: token,
    message: '✅ TEST SIGNUP SUCCESSFUL!',
    frontendPort: currentFrontendPort
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/analytics', analyticsRoutes);

// 404 handler
app.use((req, res, next) => {
  console.log(`❌ Route not found: ${req.method} ${req.url}`);
  res.status(404).json({ 
    error: 'Route not found',
    method: req.method,
    url: req.url,
    availableRoutes: [
      'GET  /api/health',
      'GET  /api/test-connection',
      'POST /api/test-post',
      'POST /api/test-signup',
      'GET  /api/get-frontend-port',
      'POST /api/register-port'
    ]
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('❌ SERVER ERROR:', err.message);
  res.status(500).json({ 
    message: 'Internal server error',
    error: err.message
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`🚀 SERVER STARTED SUCCESSFULLY`);
  console.log(`========================================`);
  console.log(`📍 Backend Port: ${PORT}`);
  console.log(`🌐 CORS: All localhost ports allowed`);
  console.log(`🔗 Test URL: http://localhost:${PORT}/api/health`);
  console.log(`📊 MongoDB: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Not connected'}`);
  console.log(`========================================\n`);
});