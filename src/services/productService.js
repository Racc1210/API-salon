const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const getAll = async (page = 1, per = 20, search = '') => {
  const offset = (page - 1) * per;
  
  let query = 'SELECT * FROM products';
  let countQuery = 'SELECT COUNT(*) as total FROM products';
  const params = { offset, per };
  
  if (search) {
    query += ' WHERE name LIKE @search OR description LIKE @search';
    countQuery += ' WHERE name LIKE @search OR description LIKE @search';
    params.search = `%${search}%`;
  }
  
  query += ' ORDER BY created_at DESC OFFSET @offset ROWS FETCH NEXT @per ROWS ONLY';
  
  const [items, count] = await Promise.all([
    db.query(query, params),
    db.query(countQuery, params)
  ]);
  
  return {
    items: items.recordset,
    meta: {
      total: count.recordset[0].total,
      page,
      per,
      totalPages: Math.ceil(count.recordset[0].total / per)
    }
  };
};

const getById = async (id) => {
  const result = await db.query(
    'SELECT * FROM products WHERE id = @id',
    { id }
  );
  return result.recordset[0];
};

const create = async (productData) => {
  const id = uuidv4();
  const { name, description, price, stock, imageUrl } = productData;
  
  await db.query(
    `INSERT INTO products (id, name, description, price, stock, image_url, created_at)
     VALUES (@id, @name, @description, @price, @stock, @imageUrl, GETDATE())`,
    { id, name, description, price, stock: stock || 0, imageUrl }
  );
  
  return getById(id);
};

const update = async (id, productData) => {
  const { name, description, price, stock, imageUrl } = productData;
  
  await db.query(
    `UPDATE products
     SET name = COALESCE(@name, name),
         description = COALESCE(@description, description),
         price = COALESCE(@price, price),
         stock = COALESCE(@stock, stock),
         image_url = COALESCE(@imageUrl, image_url)
     WHERE id = @id`,
    { id, name, description, price, stock, imageUrl }
  );
  
  return getById(id);
};

const deleteProduct = async (id) => {
  await db.query('DELETE FROM products WHERE id = @id', { id });
};

const count = async () => {
  const result = await db.query('SELECT COUNT(*) as total FROM products');
  return result.recordset[0].total;
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  delete: deleteProduct,
  count
};
