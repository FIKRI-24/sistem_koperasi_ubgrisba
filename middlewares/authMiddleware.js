const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userService = require('../services/userService');
const { errorResponse } = require('../utils/response');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Token tidak ditemukan', 401);
    }

    if (!env.jwt.secret) {
      return errorResponse(res, 'JWT secret belum dikonfigurasi', 500);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.jwt.secret);
    const user = await userService.findById(decoded.id);

    if (!user || user.status !== 'active') {
      return errorResponse(res, 'User tidak aktif atau tidak ditemukan', 401);
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'Token sudah kedaluwarsa', 401);
    }

    return errorResponse(res, 'Token tidak valid', 401);
  }
};

module.exports = authMiddleware;
