require('dotenv').config();

module.exports = {
  BOT_NAME: process.env.BOT_NAME || 'SalesBot',
  BOT_PREFIX: process.env.BOT_PREFIX || '/',
  ADMIN_NUMBER: process.env.ADMIN_NUMBER,
  DATA_FILE: process.env.DATA_FILE || '../data/sales.json'
};