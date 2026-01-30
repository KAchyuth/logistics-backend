const jwt = require('jsonwebtoken');

/**
 * Generate JWT Token
 * @param {string} id - User ID (admin or client)
 * @param {string} role - User role (admin, superadmin, client)
 * @returns {string} JWT token
 */
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = generateToken;