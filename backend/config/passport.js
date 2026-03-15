// backend/config/passport.js - CORRECTED VERSION
const passport = require("passport");

console.log("🔐 Initializing passport...");

// Force load environment
require('dotenv').config();

const hasGoogleCreds = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;

console.log("📊 Google Credentials Check:");
console.log("  Client ID:", hasGoogleCreds ? "✅ Present" : "❌ Missing");
console.log("  Client Secret:", process.env.GOOGLE_CLIENT_SECRET ? "✅ Present" : "❌ Missing");

if (hasGoogleCreds) {
  try {
    const GoogleStrategy = require("passport-google-oauth20").Strategy;
    const User = require("../models/User");
    
    console.log("✅ Loading Google OAuth strategy...");
    
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: `${process.env.BACKEND_URL}/auth/google/callback`,
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            console.log(`👤 Google auth for: ${profile.emails?.[0]?.value}`);
            
            // Find or create user logic here
            let user = await User.findOne({ googleId: profile.id });
            
            if (!user) {
              user = await User.findOne({ email: profile.emails?.[0]?.value });
              
              if (user) {
                user.googleId = profile.id;
                await user.save();
              } else {
                user = await User.create({
                  googleId: profile.id,
                  name: profile.displayName,
                  email: profile.emails?.[0]?.value,
                  picture: profile.photos?.[0]?.value || '',
                  provider: "google",
                });
              }
            }
            
            return done(null, user);
          } catch (err) {
            console.error("❌ Google auth error:", err);
            return done(err, null);
          }
        }
      )
    );
    
    console.log("✅ Google OAuth strategy loaded");
  } catch (error) {
    console.error("❌ Failed to load Google strategy:", error.message);
  }
} else {
  console.log("⚠️ Google OAuth disabled - missing credentials");
}

// Basic serialize/deserialize
passport.serializeUser((user, done) => {
  done(null, user ? user.id : null);
});

passport.deserializeUser(async (id, done) => {
  try {
    const User = require("../models/User");
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// ========== ADD THIS: Create protect middleware ==========
const protect = (req, res, next) => {
  console.log("🔐 Auth middleware checking...");
  
  if (req.isAuthenticated()) {
    console.log("✅ User authenticated:", req.user?.email);
    return next();
  }
  
  console.log("❌ User not authenticated");
  res.status(401).json({ error: "Unauthorized. Please log in." });
};

console.log("✅ Passport configured successfully");

// ========== CHANGE THIS: Export both passport and protect ==========
module.exports = {
  passport,  // passport instance
  protect    // middleware function
};