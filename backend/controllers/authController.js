import User from "../models/User.js";
import {
  generateToken,
  setTokenCookie,
  clearTokenCookie,
} from "../utils/generateToken.js";

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

/**
 * @desc    Register a new student account
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      const errors = {};
      if (!name?.trim()) errors.name = "Full name is required";
      if (!email?.trim()) errors.email = "Email address is required";
      if (!password) errors.password = "Password is required";
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields",
        errors,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
        errors: { email: "This email is already registered" },
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(201).json({
      success: true,
      message: "Account registered successfully",
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user and issue JWT cookie
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const errors = {};
      if (!email?.trim()) errors.email = "Email address is required";
      if (!password) errors.password = "Password is required";
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
        errors,
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);
    setTokenCookie(res, token);

    res.status(200).json({
      success: true,
      message: "Logged in successfully",
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log out user by clearing HttpOnly JWT cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logoutUser = (req, res) => {
  clearTokenCookie(res);
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

/**
 * @desc    Get currently authenticated user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUser(req.user),
  });
};
