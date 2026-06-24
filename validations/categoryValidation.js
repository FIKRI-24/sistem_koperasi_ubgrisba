const validateCategory = (data) => {
  const errors = {};

  if (!data.name || data.name.trim() === '') {
    errors.name = 'Nama kategori tidak boleh kosong';
  } else if (data.name.length > 100) {
    errors.name = 'Nama kategori maksimal 100 karakter';
  }

  if (data.description && data.description.length > 255) {
    errors.description = 'Deskripsi kategori maksimal 255 karakter';
  }

  if (data.status && !['active', 'inactive'].includes(data.status)) {
    errors.status = 'Status tidak valid';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      name: data.name?.trim(),
      description: data.description?.trim() || null,
      status: data.status || 'active',
    },
  };
};

module.exports = {
  validateCategory,
};
