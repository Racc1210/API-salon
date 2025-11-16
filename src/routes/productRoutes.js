const express = require('express');
const router = express.Router();
const productsController = require('../controllers/productsController');
const { verifyToken, isAdmin } = require('../middlewares/authJwt');
const { validate, schemas } = require('../middlewares/validation');

router.get('/', productsController.getAllProducts);
router.get('/:id', productsController.getProductById);
router.post('/', verifyToken, isAdmin, validate(schemas.createProduct), productsController.createProduct);
router.put('/:id', verifyToken, isAdmin, validate(schemas.updateProduct), productsController.updateProduct);
router.delete('/:id', verifyToken, isAdmin, productsController.deleteProduct);

module.exports = router;
