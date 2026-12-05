const db = require('../config/db');
class UserRepository {
  async findByEmail(email) {
    const { rows } = await db.query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    return rows[0] || null;
  }
  async findPublicById(id) {
    const { rows } = await db.query('SELECT user_id, first_name, last_name, email, role, create_date FROM users WHERE user_id=$1', [id]);
    return rows[0] || null;
  }
  async createCustomer({ firstName, lastName, email, passwordHash, phone, address }) {
    const client = await db.getClient();
    try {
      await client.query('BEGIN');
      const user = await client.query(
        `INSERT INTO users(first_name,last_name,email,password_hash,role) VALUES($1,$2,$3,$4,'CUSTOMER') RETURNING user_id,first_name,last_name,email,role,create_date`,
        [firstName,lastName,email,passwordHash]);
      const id = user.rows[0].user_id;
      await client.query('INSERT INTO customers(user_id,phone,address) VALUES($1,$2,$3)', [id, phone || null, address || null]);
      await client.query('INSERT INTO carts(user_id) VALUES($1)', [id]);
      await client.query('COMMIT');
      return user.rows[0];
    } catch (error) { await client.query('ROLLBACK'); throw error; }
    finally { client.release(); }
  }
}
module.exports = new UserRepository();
