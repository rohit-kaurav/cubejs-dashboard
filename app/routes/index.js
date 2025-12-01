const express = require('express');
const usersRouter = require('./users');

const router = express.Router();

// Forward /users to users.js routes
router.use('/users', usersRouter);

module.exports = router;