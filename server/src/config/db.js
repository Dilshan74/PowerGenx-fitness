import mongoose from 'mongoose';
import { env } from './env.js';

let connectionPromise;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000
    }).then(async () => {
      const hello = await mongoose.connection.db.admin().command({ hello: 1 });
      if (!hello.setName && hello.msg !== 'isdbgrid') {
        await mongoose.disconnect();
        throw new Error('MongoDB must be a replica set or Atlas cluster: transactions are required for safe assignments.');
      }
      return mongoose.connection;
    }).catch(async error => {
      connectionPromise = undefined;
      if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
      throw error;
    });
  }
  return connectionPromise;
}
