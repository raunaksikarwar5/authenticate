 const express = require('express');
const router = express.Router();

const supabase = require('../utils/supabase'); // Normal Client
const supabaseAdmin = require('../utils/supabaseAdmin'); // Admin Client

// ======================================================
// EMAIL + PASSWORD REGISTRATION
// ======================================================

router.post('/register/email', async (req, res) => {
  const { email, password, metadata } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required'
    });
  }

  try {
    const { data, error } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        user_metadata: metadata || {},
        email_confirm: true
      });

    if (error) throw error;

    res.status(200).json({
      message: 'User registered successfully',
      user: data.user
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ======================================================
// EMAIL OTP SEND
// ======================================================

router.post('/send-email-otp', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      error: 'Email is required'
    });
  }

  try {
    const { data, error } =
      await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true
        }
      });

    if (error) throw error;

    res.status(200).json({
      message: 'OTP sent successfully',
      data
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ======================================================
// EMAIL OTP VERIFY
// ======================================================

router.post('/verify-email-otp', async (req, res) => {
  const { email, token } = req.body;

  if (!email || !token) {
    return res.status(400).json({
      error: 'Email and OTP are required'
    });
  }

  try {
    const { data, error } =
      await supabase.auth.verifyOtp({
        email,
        token,
        type: 'email'
      });

    if (error) throw error;

    res.status(200).json({
      message: 'Email verified successfully',
      session: data.session,
      user: data.user
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ======================================================
// PHONE OTP SEND
// ======================================================

router.post('/register/otp/send', async (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({
      error: 'Phone number is required'
    });
  }

  try {
    const { data, error } =
      await supabase.auth.signInWithOtp({
        phone
      });

    if (error) throw error;

    res.status(200).json({
      message: 'OTP sent successfully',
      data
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ======================================================
// PHONE OTP VERIFY
// ======================================================

router.post('/register/otp/verify', async (req, res) => {
  const { phone, token } = req.body;

  if (!phone || !token) {
    return res.status(400).json({
      error: 'Phone and OTP are required'
    });
  }

  try {
    const { data, error } =
      await supabase.auth.verifyOtp({
        phone,
        token,
        type: 'sms'
      });

    if (error) throw error;

    res.status(200).json({
      message: 'OTP verified successfully',
      session: data.session,
      user: data.user
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ======================================================
// EMAIL + PASSWORD LOGIN
// ======================================================

router.post('/login/email', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required'
    });
  }

  try {
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password
      });

    if (error) throw error;

    res.status(200).json({
      message: 'Login successful',
      session: data.session,
      user: data.user
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ======================================================
// GOOGLE LOGIN
// ======================================================

router.get('/google', async (req, res) => {
  try {

    const { data, error } =
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'http://localhost:3000/auth/callback'
        }
      });

    if (error) throw error;

    res.status(200).json({
      url: data.url
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

// ======================================================
// GET USER
// ======================================================

router.get('/user', async (req, res) => {

  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      error: 'No token provided'
    });
  }

  try {

    const { data, error } =
      await supabase.auth.getUser(token);

    if (error) throw error;

    res.status(200).json({
      user: data.user
    });

  } catch (error) {
    res.status(401).json({
      error: error.message
    });
  }
});

// ======================================================
// LOGOUT
// ======================================================

router.post('/logout', async (req, res) => {
  try {

    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    res.status(200).json({
      message: 'Logged out successfully'
    });

  } catch (error) {
    res.status(400).json({
      error: error.message
    });
  }
});

module.exports = router;