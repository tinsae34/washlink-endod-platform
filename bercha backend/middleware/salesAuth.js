const jwt = require('jsonwebtoken');
const { SalesUserMySql } = require('../models/mysql');

const salesAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'sales') {
      return res.status(403).json({ message: 'Access denied. Sales role required.' });
    }
    const salesUser = await SalesUserMySql.findByPk(decoded.id);
    if (!salesUser || !salesUser.isActive) {
      return res.status(401).json({ message: 'Account not found or inactive' });
    }
    req.salesUser = { ...salesUser.get({ plain: true }), _id: salesUser.id };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = salesAuth;
