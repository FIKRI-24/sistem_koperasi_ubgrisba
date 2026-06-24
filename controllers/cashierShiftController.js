const cashierShiftService = require('../services/cashierShiftService');
const { successResponse, errorResponse } = require('../utils/response');

const getCurrentShift = async (req, res) => {
  try {
    const shift = await cashierShiftService.getActiveShift(req.user.id);
    return successResponse(res, 'Berhasil mengambil shift aktif', shift);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const openShift = async (req, res) => {
  try {
    const shift = await cashierShiftService.openShift(req.user.id, req.body);
    return successResponse(res, 'Shift kasir berhasil dibuka', shift, 201);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

const closeShift = async (req, res) => {
  try {
    const shift = await cashierShiftService.closeShift(req.params.id, req.user, req.body);
    return successResponse(res, 'Shift kasir berhasil ditutup', shift);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

const listShifts = async (req, res) => {
  try {
    const shifts = await cashierShiftService.listShifts(req.query);
    return successResponse(res, 'Berhasil mengambil rekap shift kasir', shifts);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getShiftDetails = async (req, res) => {
  try {
    const details = await cashierShiftService.getShiftDetails(req.params.id);

    if (!details) {
      return errorResponse(res, 'Shift tidak ditemukan', 404);
    }

    const isOwner = details.shift.cashierId === req.user.id;
    const canViewAll = cashierShiftService.canAuditShift(req.user);

    if (!isOwner && !canViewAll) {
      return errorResponse(res, 'Akses rekap shift tidak diizinkan', 403);
    }

    return successResponse(res, 'Berhasil mengambil detail shift kasir', details);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  getCurrentShift,
  openShift,
  closeShift,
  listShifts,
  getShiftDetails,
};
