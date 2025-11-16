const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { AppError } = require('../middlewares/errorHandler');

const getByUserId = async (userId) => {
  const cartResult = await db.query(
    'SELECT * FROM carts WHERE user_id = @userId',
    { userId }
  );
  
  const cart = cartResult.recordset[0];
  if (!cart) {
    return null;
  }
  
  const itemsResult = await db.query(
    `SELECT ci.*, p.name, p.image_url, p.stock
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     WHERE ci.cart_id = @cartId`,
    { cartId: cart.id }
  );
  
  return {
    id: cart.id,
    subtotal: cart.subtotal,
    items: itemsResult.recordset
  };
};

const getOrCreateCart = async (userId) => {
  let cart = await getByUserId(userId);
  
  if (!cart) {
    const id = uuidv4();
    await db.query(
      `INSERT INTO carts (id, user_id, subtotal, updated_at)
       VALUES (@id, @userId, 0, GETDATE())`,
      { id, userId }
    );
    cart = { id, subtotal: 0, items: [] };
  }
  
  return cart;
};

const addItem = async (userId, productId, quantity) => {
  const cart = await getOrCreateCart(userId);
  
  // Check product availability
  const productResult = await db.query(
    'SELECT * FROM products WHERE id = @productId',
    { productId }
  );
  
  const product = productResult.recordset[0];
  if (!product) {
    throw new AppError('Product not found', 404);
  }
  
  if (product.stock < quantity) {
    throw new AppError('Insufficient stock', 400);
  }
  
  // Check if item already in cart
  const existingItemResult = await db.query(
    'SELECT * FROM cart_items WHERE cart_id = @cartId AND product_id = @productId',
    { cartId: cart.id, productId }
  );
  
  if (existingItemResult.recordset.length > 0) {
    // Update quantity
    const newQuantity = existingItemResult.recordset[0].quantity + quantity;
    if (product.stock < newQuantity) {
      throw new AppError('Insufficient stock', 400);
    }
    
    await db.query(
      'UPDATE cart_items SET quantity = @quantity WHERE cart_id = @cartId AND product_id = @productId',
      { cartId: cart.id, productId, quantity: newQuantity }
    );
  } else {
    // Add new item
    const id = uuidv4();
    await db.query(
      `INSERT INTO cart_items (id, cart_id, product_id, quantity, price_at_addition)
       VALUES (@id, @cartId, @productId, @quantity, @price)`,
      { id, cartId: cart.id, productId, quantity, price: product.price }
    );
  }
  
  await updateCartSubtotal(cart.id);
  return getByUserId(userId);
};

const updateItem = async (userId, itemId, quantity) => {
  const cart = await getByUserId(userId);
  if (!cart) {
    throw new AppError('Cart not found', 404);
  }
  
  if (quantity === 0) {
    await db.query('DELETE FROM cart_items WHERE id = @itemId', { itemId });
  } else {
    // Check stock
    const itemResult = await db.query(
      `SELECT ci.*, p.stock FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.id = @itemId`,
      { itemId }
    );
    
    const item = itemResult.recordset[0];
    if (!item) {
      throw new AppError('Cart item not found', 404);
    }
    
    if (item.stock < quantity) {
      throw new AppError('Insufficient stock', 400);
    }
    
    await db.query(
      'UPDATE cart_items SET quantity = @quantity WHERE id = @itemId',
      { itemId, quantity }
    );
  }
  
  await updateCartSubtotal(cart.id);
  return getByUserId(userId);
};

const removeItem = async (userId, itemId) => {
  const cart = await getByUserId(userId);
  if (!cart) {
    throw new AppError('Cart not found', 404);
  }
  
  await db.query('DELETE FROM cart_items WHERE id = @itemId', { itemId });
  await updateCartSubtotal(cart.id);
};

const clear = async (userId) => {
  const cart = await getByUserId(userId);
  if (cart) {
    await db.query('DELETE FROM cart_items WHERE cart_id = @cartId', { cartId: cart.id });
    await db.query('UPDATE carts SET subtotal = 0 WHERE id = @cartId', { cartId: cart.id });
  }
};

const updateCartSubtotal = async (cartId) => {
  const result = await db.query(
    `SELECT SUM(quantity * price_at_addition) as subtotal
     FROM cart_items
     WHERE cart_id = @cartId`,
    { cartId }
  );
  
  const subtotal = result.recordset[0].subtotal || 0;
  await db.query(
    'UPDATE carts SET subtotal = @subtotal, updated_at = GETDATE() WHERE id = @cartId',
    { cartId, subtotal }
  );
};

module.exports = {
  getByUserId,
  addItem,
  updateItem,
  removeItem,
  clear
};
