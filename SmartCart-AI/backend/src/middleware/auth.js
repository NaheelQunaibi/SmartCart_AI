const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const db = require('../config/db');

const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ success: false, message: 'Authentication token is required.' });
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); }
  catch (_) { return res.status(401).json({ success: false, message: 'Invalid or expired token.' }); }
  const result = await db.query('SELECT user_id, first_name, last_name, email, role FROM users WHERE user_id = $1', [payload.sub]);
  if (!result.rowCount) return res.status(401).json({ success: false, message: 'User no longer exists.' });
  req.user = result.rows[0];
  next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Authentication required.' });
  if (!roles.includes(req.user.role)) return res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' });
  next();
};
module.exports = { authenticate, authorize };
