const settingService = require('../services/settingService');
const { successResponse, errorResponse } = require('../utils/response');

const validateSettings = (body) => {
  const errors = {};

  const cooperativeName = body.cooperativeName?.trim();
  const cooperativeAddress = body.cooperativeAddress?.trim();
  const cooperativePhone = body.cooperativePhone?.trim();
  const receiptFooter = body.receiptFooter?.trim();

  if (!cooperativeName) {
    errors.cooperativeName = 'Nama koperasi wajib diisi';
  } else if (cooperativeName.length > 150) {
    errors.cooperativeName = 'Nama koperasi maksimal 150 karakter';
  }

  if (!cooperativeAddress) {
    errors.cooperativeAddress = 'Alamat koperasi wajib diisi';
  } else if (cooperativeAddress.length > 255) {
    errors.cooperativeAddress = 'Alamat koperasi maksimal 255 karakter';
  }

  if (!cooperativePhone) {
    errors.cooperativePhone = 'Nomor telepon wajib diisi';
  } else if (cooperativePhone.length > 50) {
    errors.cooperativePhone = 'Nomor telepon maksimal 50 karakter';
  }

  if (!receiptFooter) {
    errors.receiptFooter = 'Footer struk wajib diisi';
  } else if (receiptFooter.length > 255) {
    errors.receiptFooter = 'Footer struk maksimal 255 karakter';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: {
      cooperativeName,
      cooperativeAddress,
      cooperativePhone,
      receiptFooter,
    },
  };
};

const getSettings = async (req, res) => {
  try {
    const settings = await settingService.getSettings();
    return successResponse(res, 'Berhasil mengambil pengaturan koperasi', settings);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const updateSettings = async (req, res) => {
  try {
    const validation = validateSettings(req.body);

    if (!validation.isValid) {
      return errorResponse(res, 'Validasi pengaturan gagal', 422, validation.errors);
    }

    const settings = await settingService.updateSettings(validation.data);
    return successResponse(res, 'Pengaturan koperasi berhasil diperbarui', settings);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
