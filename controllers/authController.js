const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/response');
const { validateLogin } = require('../validations/authValidation');

const login = async (req, res) => {
  try {
    const validation = validateLogin(req.body);

    if (!validation.isValid) {
      return errorResponse(res, 'Validasi login gagal', 422, validation.errors);
    }

    const authResult = await authService.login(validation.data);

    if (!authResult) {
      return errorResponse(res, 'Username/email atau password salah', 401);
    }

    return successResponse(res, 'Login berhasil', authResult);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const logout = (req, res) => {
  return successResponse(res, 'Logout berhasil');
};

const profile = (req, res) => {
  return successResponse(res, 'Profile user login', {
    user: req.user,
  });
};

module.exports = {
  login,
  logout,
  profile,
};
