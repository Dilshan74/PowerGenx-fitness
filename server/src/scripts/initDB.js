import mongoose from 'mongoose';
import {connectDB} from '../config/db.js';
import * as models from '../models/index.js';
import {ensureDefaultTemplates} from '../services/templates.js';
try{
  await connectDB();
  // Explicitly create empty collections so they are visible in Compass/Atlas.
  for(const model of Object.values(models)){
    try{await model.createCollection();}catch(e){if(e.code!==48)throw e;}
    await model.createIndexes();
  }
  await ensureDefaultTemplates();
  console.log('All Power GenX Fitness database collections and indexes initialized.');
}catch(e){console.error(e.message);process.exitCode=1;}
finally{await mongoose.disconnect();}
