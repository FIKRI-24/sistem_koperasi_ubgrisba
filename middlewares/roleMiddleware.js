const { errorResponse } = require('../utils/response');
const { hasRole } = require('../utils/roles');

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'User belum terautentikasi', 401);
    }

    if (!hasRole(req.user, allowedRoles)) {
      return errorResponse(res, 'Akses role tidak diizinkan', 403);
    }

    return next();
  };
};

module.exports = roleMiddleware;
