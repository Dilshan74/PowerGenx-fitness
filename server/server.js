import app from './src/app.js';
import mongoose from 'mongoose';
import {env} from './src/config/env.js';
import {connectDB} from './src/config/db.js';
import * as models from './src/models/index.js';

export default app;

async function startLocalServer(){
 try{
  mongoose.connection.on('disconnected',()=>console.warn('Database disconnected'));
  mongoose.connection.on('reconnected',()=>console.log('Database reconnected:',mongoose.connection.name));
  mongoose.connection.on('error',err=>console.error('Database error:',err.message));

  await connectDB();
  console.log('Database connected:',mongoose.connection.name);
  // Ensure collections/indexes exist before multi-document transactions.
  await Promise.all(Object.values(models).map(model=>model.init()));
  const server=app.listen(env.PORT,()=>console.log('Power GenX Fitness API running at http://localhost:'+env.PORT));
  const shutdown=()=>server.close(async()=>{await mongoose.disconnect();process.exit(0);});
  process.once('SIGTERM',shutdown);
  process.once('SIGINT',shutdown);
}catch(error){
  console.error('Database connection / server startup failed:',error.message);
  await mongoose.disconnect();
  process.exitCode=1;
 }
}

if(process.env.VERCEL!=='1'){
 await startLocalServer();
}
