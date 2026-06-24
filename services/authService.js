const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userService = require('./userService');

const createToken = (user) => {
  if (!env.jwt.secret) {
    throw new Error('JWT_SECRET belum diatur di .env');
  }

  return jwt.sign(
    {
      id: user.id,
      role: user.role.name,
    },
    env.jwt.secret,
    {
      expiresIn: env.jwt.expiresIn,
    },
  );
};

const login = async ({ identifier, password }) => {
  const user = await userService.findForLogin(identifier);

  if (!user || user.status !== 'active') {
    return null;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return null;
  }

  delete user.password;

  return {
    token: createToken(user),
    user,
  };
};

module.exports = {
  login,
  createToken,
};
