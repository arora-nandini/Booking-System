
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

const registerUser = async ({ name, email, password }) => {
  // missing something
  if (!name?.trim() || !email?.trim() || !password) {
    const error = new Error('Name, email and password are required');
    error.statusCode = 400;
    throw error;
  }

  // wrote email regex with help of google
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email.trim())) {
    const error = new Error('Please provide a valid email address');
    error.statusCode = 400;
    throw error;
  }

  
  if (password.length < 8) {
    const error = new Error('Password must be at least 8 characters long');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEmail = email.trim().toLowerCase();


  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    const error = new Error('Email already registered');
    error.statusCode = 409;
    throw error;
  }

  
  const hashedPassword = await bcrypt.hash(password, 12);

  try {
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };
  } catch (error) {
    
    if (error.code === 11000) {
      const duplicateError = new Error('Email already registered');
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

export { registerUser };
