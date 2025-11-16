const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { AppError } = require('../middlewares/errorHandler');

const getAll = async (userId, state, page = 1, per = 20) => {
  const offset = (page - 1) * per;
  
  let query = `SELECT b.*, t.name as treatment_name, u.name as user_name, u.phone as user_phone
               FROM bookings b
               JOIN treatments t ON b.treatment_id = t.id
               JOIN users u ON b.user_id = u.id`;
  
  let countQuery = 'SELECT COUNT(*) as total FROM bookings b';
  
  const params = { offset, per };
  const conditions = [];
  
  if (userId) {
    conditions.push('b.user_id = @userId');
    params.userId = userId;
  }
  
  if (state) {
    conditions.push('b.state = @state');
    params.state = state;
  }
  
  if (conditions.length > 0) {
    const whereClause = ' WHERE ' + conditions.join(' AND ');
    query += whereClause;
    countQuery += whereClause;
  }
  
  query += ' ORDER BY b.scheduled_date DESC, b.scheduled_time DESC OFFSET @offset ROWS FETCH NEXT @per ROWS ONLY';
  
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

const getAvailableSlots = async (date) => {
  // Business hours: 9 AM to 6 PM, 1-hour slots
  const allSlots = [];
  for (let hour = 9; hour < 18; hour++) {
    allSlots.push(`${hour.toString().padStart(2, '0')}:00`);
  }
  
  // Get booked slots for the date
  const result = await db.query(
    `SELECT scheduled_time FROM bookings
     WHERE scheduled_date = @date 
       AND state IN ('PENDING', 'APPROVED')`,
    { date }
  );
  
  const bookedTimes = result.recordset.map(r => r.scheduled_time);
  const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));
  
  return availableSlots;
};

const create = async (bookingData) => {
  const { userId, treatmentId, scheduledDate, scheduledTime, note } = bookingData;
  
  // Check if slot is available
  const existingResult = await db.query(
    `SELECT * FROM bookings
     WHERE scheduled_date = @scheduledDate
       AND scheduled_time = @scheduledTime
       AND state IN ('PENDING', 'APPROVED')`,
    { scheduledDate, scheduledTime }
  );
  
  if (existingResult.recordset.length > 0) {
    throw new AppError('Time slot not available', 400);
  }
  
  const id = uuidv4();
  await db.query(
    `INSERT INTO bookings (id, user_id, treatment_id, scheduled_date, scheduled_time, state, note, created_at)
     VALUES (@id, @userId, @treatmentId, @scheduledDate, @scheduledTime, 'PENDING', @note, GETDATE())`,
    { id, userId, treatmentId, scheduledDate, scheduledTime, note }
  );
  
  const result = await db.query('SELECT * FROM bookings WHERE id = @id', { id });
  return result.recordset[0];
};

const updateState = async (id, state) => {
  await db.query(
    'UPDATE bookings SET state = @state WHERE id = @id',
    { id, state }
  );
  
  const result = await db.query('SELECT * FROM bookings WHERE id = @id', { id });
  return result.recordset[0];
};

const cancel = async (id, userId) => {
  const result = await db.query(
    'SELECT * FROM bookings WHERE id = @id AND user_id = @userId',
    { id, userId }
  );
  
  if (result.recordset.length === 0) {
    throw new AppError('Booking not found', 404);
  }
  
  await db.query(
    "UPDATE bookings SET state = 'CANCELLED' WHERE id = @id",
    { id }
  );
};

const countByState = async (state) => {
  const result = await db.query(
    'SELECT COUNT(*) as total FROM bookings WHERE state = @state',
    { state }
  );
  return result.recordset[0].total;
};

module.exports = {
  getAll,
  getAvailableSlots,
  create,
  updateState,
  cancel,
  countByState
};
