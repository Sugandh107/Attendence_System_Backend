const express = require('express');
const router = express.Router();
const User = require('../models/User');

// LOGIN ROUTE  
router.post('/login', async (req, res) => {
  const { loginInput, password } = req.body; // loginInput can be Name or Email
    console.log("Login Attempt")
  // 1. HARDCODED ADMIN CHECK
  if (loginInput === 'admin' && password === 'admin@123') {

    return res.json({
      _id: 'admin-master',
      name: 'Super Admin',
      role: 'admin'
    });
  }

  // 2. HARDCODED FACULTY CHECK (Generic)
  if (loginInput === 'faculty' && password === 'faculty@123') {
    return res.json({
      _id: 'faculty-guest',
      name: 'Guest Faculty',
      role: 'faculty'
    });
  }

  // 3. DATABASE CHECK (For faculties added by Admin)
  try {
    // Allow login by Name OR Email
    const user = await User.findOne({ 
      $or: [{ email: loginInput }, { name: loginInput }] 
    });

    if (user && user.password === password) {
      return res.json({
        _id: user._id,
        name: user.name,
        role: user.role,
        email: user.email
      });
    } else {
      return res.status(401).json({ message: 'Invalid Credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// REGISTER ROUTE (Admin uses this to add Faculty)
router.post('/register', async (req, res) => {
  try {
    const newUser = new User({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: 'faculty', // Force role to faculty
      department: req.body.department
    });
    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET ALL FACULTIES
router.get('/faculties', async (req, res) => {
  try {
    const users = await User.find({ role: 'faculty' });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, email, department } = req.body;
    // Note: Password update logic is skipped here for simplicity but can be added
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, department },
      { new: true }
    ).select('-password');
    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// NEW: Delete Faculty
router.delete('/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Faculty deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;