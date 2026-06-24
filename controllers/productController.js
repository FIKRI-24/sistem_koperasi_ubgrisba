const productService = require('../services/productService');
const { successResponse, errorResponse } = require('../utils/response');
const { ROLES, hasRole } = require('../utils/roles');
const { validateProduct } = require('../validations/productValidation');

const sanitizeProductForRole = (product, user) => {
  if (!product || hasRole(user, [ROLES.MANAGER])) {
    return product;
  }

  const { purchasePrice, ...safeProduct } = product;
  return safeProduct;
};

const getAllProducts = async (req, res) => {
  try {
    const { search, categoryId } = req.query;
    const products = await productService.findAll(search, categoryId);
    const visibleProducts = hasRole(req.user, [ROLES.MANAGER])
      ? products
      : products.filter((product) => product.status === 'active');

    return successResponse(
      res,
      'Berhasil mengambil daftar produk',
      visibleProducts.map((product) => sanitizeProductForRole(product, req.user)),
    );
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.findById(id);
    
    if (!product) {
      return errorResponse(res, 'Produk tidak ditemukan', 404);
    }
    
    return successResponse(res, 'Berhasil mengambil detail produk', sanitizeProductForRole(product, req.user));
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const getProductByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;
    const product = await productService.findByBarcode(barcode);
    
    if (!product) {
      return errorResponse(res, 'Produk dengan barcode tersebut tidak ditemukan atau sedang tidak aktif', 404);
    }
    
    return successResponse(res, 'Berhasil mengambil produk', sanitizeProductForRole(product, req.user));
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

const createProduct = async (req, res) => {
  try {
    const validation = validateProduct(req.body);
    
    if (!validation.isValid) {
      return errorResponse(res, 'Validasi gagal', 422, validation.errors);
    }
    
    const newProduct = await productService.create(validation.data);
    return successResponse(res, 'Produk berhasil ditambahkan', newProduct, 201);
  } catch (error) {
    // Tangkap error duplikat dari service
    if (error.message.includes('sudah digunakan')) {
      return errorResponse(res, error.message, 422);
    }
    return errorResponse(res, error.message);
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.findById(id);
    
    if (!product) {
      return errorResponse(res, 'Produk tidak ditemukan', 404);
    }
    
    const validation = validateProduct(req.body);
    
    if (!validation.isValid) {
      return errorResponse(res, 'Validasi gagal', 422, validation.errors);
    }
    
    const updatedProduct = await productService.update(id, validation.data);
    return successResponse(res, 'Produk berhasil diperbarui', updatedProduct);
  } catch (error) {
    if (error.message.includes('sudah digunakan')) {
      return errorResponse(res, error.message, 422);
    }
    return errorResponse(res, error.message);
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await productService.findById(id);
    
    if (!product) {
      return errorResponse(res, 'Produk tidak ditemukan', 404);
    }
    
    await productService.remove(id);
    return successResponse(res, 'Produk berhasil dinonaktifkan');
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  getProductByBarcode,
  createProduct,
  updateProduct,
  deleteProduct,
};
