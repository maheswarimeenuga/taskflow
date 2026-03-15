const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const { OAuth2Client } = require("google-auth-library");

// Google OAuth client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT token
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

// ----------------------------
// Signup
// ----------------------------
const signup = async (req, res) => {
  try {
    console.log("📝 Signup request received:", req.body.email);
    const { name, email, password } = req.body;
    
    if (!name || !email || !password)
      return res.status(400).json({ message: "Please fill all fields" });

    const userExists = await User.findOne({ email });
    if (userExists) {
      console.log("⚠️ User already exists:", email);
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ 
      name, 
      email, 
      password: hashedPassword,
      provider: "email" 
    });

    console.log("✅ New user created:", user.email);
    
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("❌ Signup error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// ----------------------------
// Login
// ----------------------------
const login = async (req, res) => {
  try {
    console.log("🔐 Login attempt for:", req.body.email);
    const { email, password } = req.body;
    
    // Use select('+password') to get the password field
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      console.log("⚠️ User not found:", email);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check if user has a password (Google users might not)
    if (!user.password) {
      console.log("⚠️ User has no password set (Google user):", email);
      return res.status(400).json({ 
        message: "Please use Google Sign-In for this account" 
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (isPasswordValid) {
      console.log("✅ Login successful:", email);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        picture: user.picture || '',
        token: generateToken(user._id),
      });
    } else {
      console.log("❌ Invalid password for:", email);
      res.status(400).json({ message: "Invalid credentials" });
    }
  } catch (error) {
    console.error("❌ Login error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// ----------------------------
// Get Current User
// ----------------------------
const getMe = async (req, res) => {
  try {
    res.json(req.user);
  } catch (error) {
    console.error("❌ GetMe error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

// ----------------------------
// Google Login (POST from frontend - UPDATED)
// ----------------------------
const googleLogin = async (req, res) => {
  try {
    const { tokenId } = req.body;
    console.log("📱 Google token received for verification");
    
    if (!tokenId) {
      console.log("❌ No tokenId provided");
      return res.status(400).json({ message: "Token ID is required" });
    }

    // Verify Google token
    const ticket = await client.verifyIdToken({
      idToken: tokenId,
      audience: process.env.GOOGLE_CLIENT_ID, // Must match your Client ID
    });

    const { sub: googleId, email, name, picture } = ticket.getPayload();
    console.log("✅ Google token verified for:", email);

    if (!email) {
      console.log("❌ No email in Google profile");
      return res.status(400).json({ message: "Email not found in Google profile" });
    }

    // Try to find user by Google ID first
    let user = await User.findOne({ googleId });

    if (!user) {
      // If not found by Google ID, try by email
      user = await User.findOne({ email });
      
      if (user) {
        // User exists with email but not Google ID - update with Google ID
        console.log("🔄 Existing user found by email, updating with Google ID:", email);
        user.googleId = googleId;
        user.isGoogleAuth = true;
        user.picture = picture || user.picture;
        user.provider = "google";
        await user.save();
      } else {
        // Create new user
        console.log("👤 Creating new user for Google login:", email);
        const randomPassword = bcrypt.hashSync(Math.random().toString(36).slice(-8), 10);
        user = await User.create({
          name,
          email,
          password: randomPassword,
          picture: picture || '',
          googleId,
          isGoogleAuth: true,
          provider: "google"
        });
        console.log("✅ New Google user created:", user.email);
      }
    } else {
      console.log("✅ Existing Google user found:", user.email);
    }

    // Generate JWT token
    const token = generateToken(user._id);

    // Return user data with token
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      picture: user.picture || picture || '',
      token,
      isGoogleUser: true,
      provider: user.provider
    });

  } catch (error) {
    console.error("❌ Google login error:", error.message);
    
    // Provide specific error messages
    if (error.message.includes('Token used too late')) {
      return res.status(400).json({ 
        message: "Google token expired. Please try again." 
      });
    }
    if (error.message.includes('audience')) {
      console.error("❌ Audience mismatch. Expected:", process.env.GOOGLE_CLIENT_ID);
      return res.status(400).json({ 
        message: "Invalid Google Client ID configuration.",
        hint: "Please check your GOOGLE_CLIENT_ID in .env file" 
      });
    }
    if (error.message.includes('Wrong number of segments')) {
      return res.status(400).json({ 
        message: "Invalid Google token format." 
      });
    }
    
    res.status(500).json({ 
      message: "Google authentication failed",
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// ----------------------------
// Forgot Password
// ----------------------------
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("🔑 Forgot password request for:", email);
    
    const user = await User.findOne({ email });
    if (!user) {
      console.log("⚠️ User not found for password reset:", email);
      return res.status(404).json({ message: "User not found" });
    }

    // Check if user is Google auth (can't reset password)
    if (user.isGoogleAuth && !user.password) {
      console.log("⚠️ Google user trying to reset password:", email);
      return res.status(400).json({ 
        message: "Google accounts cannot reset password. Please use Google Sign-In." 
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 min
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    console.log("📧 Sending reset email to:", email);
    
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: { 
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASS 
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Password Reset Request - TaskFlow",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Password Reset Request</h2>
          <p>You requested to reset your password for TaskFlow.</p>
          <p>Click the link below to reset your password (valid for 10 minutes):</p>
          <a href="${resetUrl}" style="
            display: inline-block;
            padding: 10px 20px;
            background-color: #4f46e5;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            margin: 10px 0;
          ">Reset Password</a>
          <p>Or copy this link: ${resetUrl}</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr>
          <p style="color: #666; font-size: 12px;">
            TaskFlow Team<br>
            This is an automated message, please do not reply.
          </p>
        </div>
      `,
    });

    res.json({ 
      message: "Email sent with reset instructions",
      note: "Check your email and spam folder" 
    });
  } catch (err) {
    console.error("❌ Forgot password error:", err.message);
    res.status(500).json({ 
      message: "Failed to send reset email. Please try again later." 
    });
  }
};

// ----------------------------
// Reset Password
// ----------------------------
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    console.log("🔑 Reset password attempt with token");

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      console.log("❌ Invalid or expired reset token");
      return res.status(400).json({ 
        message: "Invalid or expired token. Please request a new password reset." 
      });
    }

    // Check if user is Google auth (can't set password)
    if (user.isGoogleAuth && user.provider === "google") {
      console.log("⚠️ Google user trying to set password:", user.email);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();
      return res.status(400).json({ 
        message: "Google accounts cannot set password. Please use Google Sign-In." 
      });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    console.log("✅ Password reset successful for:", user.email);
    
    res.json({ 
      message: "Password reset successful",
      redirect: "/login" 
    });
  } catch (err) {
    console.error("❌ Reset password error:", err.message);
    res.status(500).json({ 
      message: "Failed to reset password. Please try again." 
    });
  }
};

module.exports = {
  signup,
  login,
  getMe,
  googleLogin,
  forgotPassword,
  resetPassword,
};