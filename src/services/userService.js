const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const findByPhone = async (phone) => {
  const result = await db.query(
    'SELECT * FROM users WHERE phone = @phone',
    { phone }
  );
  return result.recordset[0];
};

const findById = async (id) => {
  const result = await db.query(
    'SELECT * FROM users WHERE id = @id',
    { id }
  );
  return result.recordset[0];
};

const create = async (userData) => {
  const id = uuidv4();
  const { phone, name, lastName, passwordHash, role } = userData;
  
  await db.query(
    `INSERT INTO users (id, phone, name, last_name, password_hash, role, created_at)
     VALUES (@id, @phone, @name, @lastName, @passwordHash, @role, GETDATE())`,
    { id, phone, name, lastName, passwordHash, role }
  );
  
  return findById(id);
};

const update = async (id, userData) => {
  const { name, lastName } = userData;
  
  await db.query(
    `UPDATE users 
     SET name = COALESCE(@name, name),
         last_name = COALESCE(@lastName, last_name)
     WHERE id = @id`,
    { id, name, lastName }
  );
  
  return findById(id);
};

const count = async () => {
  const result = await db.query('SELECT COUNT(*) as total FROM users WHERE role = @role', { role: 'USER' });
  return result.recordset[0].total;
};

module.exports = {
  findByPhone,
  findById,
  create,
  update,
  count
};
