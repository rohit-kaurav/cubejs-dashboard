const express = require('express');

const app = express.Router();

const usersController = require('../controllers/users.controller');

// GET /users - fetch users list
app.post('/list', usersController.getUserData);
app.post('/meta', usersController.getCubesMeta);

module.exports = app;