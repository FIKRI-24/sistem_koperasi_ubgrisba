const validateLogin = (body) => {
  const identifier = body.identifier || body.email || body.username;
  const password = body.password;
  const errors = {};

  if (!identifier || typeof identifier !== 'string') {
    errors.identifier = 'Username atau email wajib diisi';
  }

  if (!password || typeof password !== 'string') {
    errors.password = 'Password wajib diisi';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      identifier: typeof identifier === 'string' ? identifier.trim() : '',
      password,
    },
  };
};

module.exports = {
  validateLogin,
};
