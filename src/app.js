const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors());
app.use(cookieParser());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth.routes'));

module.exports = app;
