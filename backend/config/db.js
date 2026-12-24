const mongoose = require('mongoose');

let lastDbError = null;

const connectDB = async () => {
  const uri = (process.env.MONGO_URI || '').trim();
  if (!uri) {
    lastDbError = 'MONGO_URI environment variable is missing';
    console.error(`MongoDB connection error: ${lastDbError}`);
    return;
  }

  try {
    const conn = await mongoose.connect(uri);
    lastDbError = null;
    console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  } catch (err) {
    lastDbError = err.message;
    console.error(`MongoDB connection error: ${err.message}`);
  }
};

const getDbStatus = () => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return {
    state: states[mongoose.connection.readyState] || 'unknown',
    readyState: mongoose.connection.readyState,
    dbName: mongoose.connection.name || null,
    hasMongoUri: Boolean((process.env.MONGO_URI || '').trim()),
    lastError: lastDbError,
  };
};

module.exports = connectDB;
module.exports.getDbStatus = getDbStatus;
