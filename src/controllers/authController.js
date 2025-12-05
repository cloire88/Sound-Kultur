const bcrypt = require('bcryptjs');
const { getPrismaClient } = require('../config/database');
const { generateToken } = require('../utils/jwt');

const prisma = getPrismaClient();

/**
 * Register new user
 * POST /api/auth/register
 */
async function register(req, res, next) {
  try {
    const { username, password } = req.body;

    // Check if username already exists
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Username already exists',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
      },
      select: {
        username: true,
        created_at: true,
      },
    });

    // Generate token
    const token = generateToken({ 
      username: user.username,
      created_at: user.created_at 
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Login user
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    // Generate token
    const token = generateToken({ 
      username: user.username,
      created_at: user.created_at 
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          username: user.username,
          created_at: user.created_at,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get current user profile
 * GET /api/auth/me
 */
async function getProfile(req, res, next) {
  try {
    const user = await prisma.user.findUnique({
      where: { username: req.user.username },
      select: {
        username: true,
        created_at: true,
        _count: {
          select: {
            tracks: true,
            likes: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getProfile,
};
