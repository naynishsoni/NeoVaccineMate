const mongoose = require('mongoose');
require('dotenv').config();

module.exports = async function connectDB() {
    return mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 });
};
