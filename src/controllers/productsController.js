const productService = require('../services/productService');
const { AppError } = require('../middlewares/errorHandler');

const getAllProducts = async (req, res, next) => {
  try {
    const { page = 1, per = 20, search } = req.query;
    const result = await productService.getAll(parseInt(page), parseInt(per), search);
    
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productService.getById(id);
    
    if (!product) {
      return next(new AppError('Product not found', 404));
    }
    
    res.json(product);
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const product = await productService.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await productService.update(id, req.body);
    
    if (!product) {
      return next(new AppError('Product not found', 404));
    }
    
    res.json(product);
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    await productService.delete(id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
