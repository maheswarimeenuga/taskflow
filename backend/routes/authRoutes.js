// backend/routes/authRoutes.js - COMPLETE FIXED VERSION
const express = require('express');
const router = express.Router();
const passport = require('passport');
require('../config/passport');
const jwt = require('jsonwebtoken'); // ✅ SINGLE DECLARATION - REMOVED DUPLICATE

// Import controllers
const {
  signup,
  login,
  getMe,
  googleLogin,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Generate JWT token helper
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

// ----------------------------
// DEBUG SIGNUP (for testing)
// ----------------------------
router.post('/debug-signup', async (req, res) => {
  try {
    console.log('🔧 DEBUG SIGNUP:', req.body);
    
    // Simple validation
    if (!req.body.email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    // Try to create user
    const User = require('../models/User');
    const bcrypt = require('bcryptjs');
    
    // Check if user exists
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      console.log('⚠️ User already exists:', req.body.email);
      // Generate token for existing user
      const token = generateToken(existingUser._id);
      return res.json({
        _id: existingUser._id,
        name: existingUser.name,
        email: existingUser.email,
        token: token,
        message: 'User already exists, returning token'
      });
    }
    
    // Create new user
    const hashedPassword = await bcrypt.hash(req.body.password || 'default123', 10);
    const user = await User.create({
      name: req.body.name || req.body.email.split('@')[0],
      email: req.body.email,
      password: hashedPassword
    });
    
    console.log('✅ User created:', user.email);
    
    // Generate token
    const token = generateToken(user._id);
    
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: token,
      message: 'Debug signup successful!'
    });
    
  } catch (error) {
    console.error('❌ Debug signup error:', error.message);
    console.error('Stack:', error.stack);
    
    // Fallback: return test user
    const token = jwt.sign({ id: 'fallback_' + Date.now() }, process.env.JWT_SECRET || 'test', { expiresIn: '30d' });
    
    res.json({
      _id: 'fallback_' + Date.now(),
      name: req.body.name || 'Fallback User',
      email: req.body.email || 'fallback@example.com',
      token: token,
      message: 'Using fallback mode due to error: ' + error.message,
      error: error.message
    });
  }
});

// ----------------------------
// Traditional Google OAuth routes (Redirect flow)
// ----------------------------
router.get('/google',
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    prompt: 'select_account' // Force account selection
  })
);

router.get('/google/callback',
  passport.authenticate('google', { 
    failureRedirect: `${process.env.FRONTEND_URL || 'http://localhost:5174'}/login?error=google_auth_failed`,
    session: false
  }),
  (req, res) => {
    try {
      // Generate JWT token
      const token = generateToken(req.user._id);
      
      // Prepare user data
      const userData = {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        picture: req.user.picture || '',
        token: token
      };
      
      // Redirect to frontend with token
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5174';
      res.redirect(`${frontendUrl}/auth-success?token=${token}&user=${encodeURIComponent(JSON.stringify(userData))}`);
    } catch (error) {
      console.error("Google callback error:", error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5174';
      res.redirect(`${frontendUrl}/login?error=token_generation_failed`);
    }
  }
);

// ----------------------------
// Token-based Google Login (POST from frontend)
// ----------------------------
router.post('/google', googleLogin);

// ----------------------------
// Regular Email/Password Auth
// ----------------------------
router.post('/signup', signup);
router.post('/login', login);

// ----------------------------
// Password Reset
// ----------------------------
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

// ----------------------------
// Protected Routes
// ----------------------------
router.get('/me', authMiddleware, getMe);

module.exports = router;