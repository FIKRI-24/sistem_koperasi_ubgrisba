const supplierService = require('../services/supplierService');
const { successResponse, errorResponse } = require('../utils/response');

const getAllSuppliers = async (req, res) => {
  try {
    const suppliers = await supplierService.getAllSuppliers();
    return successResponse(res, 'Berhasil mengambil daftar supplier', suppliers);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getActiveSuppliers = async (req, res) => {
  try {
    const suppliers = await supplierService.getActiveSuppliers();
    return successResponse(res, 'Berhasil mengambil daftar supplier aktif', suppliers);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getSupplierById = async (req, res) => {
  try {
    const supplier = await supplierService.getSupplierById(req.params.id);
    if (!supplier) return errorResponse(res, 'Supplier tidak ditemukan', 404);
    return successResponse(res, 'Berhasil mengambil detail supplier', supplier);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const createSupplier = async (req, res) => {
  try {
    if (!req.body.name) return errorResponse(res, 'Nama supplier wajib diisi', 400);
    const id = await supplierService.createSupplier(req.body);
    return successResponse(res, 'Supplier berhasil ditambahkan', { id }, 201);
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

const updateSupplier = async (req, res) => {
  try {
    if (!req.body.name) return errorResponse(res, 'Nama supplier wajib diisi', 400);
    const affected = await supplierService.updateSupplier(req.params.id, req.body);
    if (affected === 0) return errorResponse(res, 'Supplier tidak ditemukan', 404);
    return successResponse(res, 'Supplier berhasil diupdate');
  } catch (error) {
    return errorResponse(res, error.message, 400);
  }
};

module.exports = {
  getAllSuppliers,
  getActiveSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier
};
