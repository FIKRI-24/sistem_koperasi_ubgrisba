const categoryService = require('../services/categoryService');
const { successResponse, errorResponse } = require('../utils/response');
const { validateCategory } = require('../validations/categoryValidation');

const getAllCategories = async (req, res) => {
  try {
    const { search } = req.query;
    const categories = await categoryService.findAll(search);
    return successResponse(res, 'Berhasil mengambil daftar kategori', categories);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoryService.findById(id);
    
    if (!category) {
      return errorResponse(res, 'Kategori tidak ditemukan', 404);
    }
    
    return successResponse(res, 'Berhasil mengambil detail kategori', category);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const createCategory = async (req, res) => {
  try {
    const validation = validateCategory(req.body);
    
    if (!validation.isValid) {
      return errorResponse(res, 'Validasi gagal', 422, validation.errors);
    }
    
    const newCategory = await categoryService.create(validation.data);
    return successResponse(res, 'Kategori berhasil ditambahkan', newCategory, 201);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoryService.findById(id);
    
    if (!category) {
      return errorResponse(res, 'Kategori tidak ditemukan', 404);
    }
    
    const validation = validateCategory(req.body);
    
    if (!validation.isValid) {
      return errorResponse(res, 'Validasi gagal', 422, validation.errors);
    }
    
    const updatedCategory = await categoryService.update(id, validation.data);
    return successResponse(res, 'Kategori berhasil diperbarui', updatedCategory);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await categoryService.findById(id);
    
    if (!category) {
      return errorResponse(res, 'Kategori tidak ditemukan', 404);
    }
    
    await categoryService.remove(id);
    return successResponse(res, 'Kategori berhasil dinonaktifkan');
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
