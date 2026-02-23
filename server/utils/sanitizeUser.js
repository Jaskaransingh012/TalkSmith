/**
 * Sanitizes a user object for API responses.
 * Removes password and sensitive fields.
 * @param {Object} user - Mongoose user document or plain object
 * @returns {Object} Safe user object with id, name, email, role
 */
function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

/**
 * Sanitizes an array of users.
 * @param {Array} users - Array of user documents
 * @returns {Array} Array of sanitized users
 */
function sanitizeUsers(users) {
  if (!Array.isArray(users)) return [];
  return users.map(sanitizeUser);
}

module.exports = {
  sanitizeUser,
  sanitizeUsers
};
