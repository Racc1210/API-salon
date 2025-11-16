const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { verifyToken, isUser } = require('../middlewares/authJwt');
const { validate, schemas } = require('../middlewares/validation');

router.get('/', verifyToken, isUser, cartController.getCart);
router.post('/', verifyToken, isUser, validate(schemas.addToCart), cartController.addToCart);
router.put('/:itemId', verifyToken, isUser, validate(schemas.updateCartItem), cartController.updateCartItem);
router.delete('/:itemId', verifyToken, isUser, cartController.removeFromCart);
router.delete('/', verifyToken, isUser, cartController.clearCart);

module.exports = router;
