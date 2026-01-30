/**
 * Admin only access
 * Must be used AFTER protect middleware
 */
const adminOnly = (req, res, next) => {
  // Check if user role is admin or superadmin
  if (req.userRole === 'admin' || req.userRole === 'superadmin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin only.'
    });
  }
};

module.exports = adminOnly;