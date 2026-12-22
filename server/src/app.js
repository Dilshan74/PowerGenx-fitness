import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import {env} from './config/env.js';
import auth from './routes/auth.routes.js';
import clients from './routes/client.routes.js';
import instructors from './routes/instructor.routes.js';
import dashboard from './routes/dashboard.routes.js';
import reports from './routes/report.routes.js';
import notifications from './routes/notification.routes.js';
import templates from './routes/template.routes.js';
import {notFound,errorHandler} from './middleware/errors.js';

const app=express();
app.disable('x-powered-by');
app.use(helmet());
const allowedOrigins=env.CORS_ORIGIN.split(',').map(s=>s.trim());
app.use((req,res,next)=>{
 const origin=req.headers.origin;
 let sameOrigin=false;
 if(origin&&req.headers.host){
  try{sameOrigin=new URL(origin).host===req.headers.host;}catch{}
 }
 cors({origin:!origin||allowedOrigins.includes(origin)||sameOrigin})(req,res,next);
});
app.use(express.json({limit:'64kb'}));
app.use(rateLimit({windowMs:60*1000,limit:200,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Too many requests'}}));
app.get('/api/health',(req,res)=>{
  const connected=mongoose.connection.readyState===1;
  res.status(connected?200:503).json({status:connected?'ok':'database_unavailable'});
});
app.use('/api/auth',auth);
app.use('/api/clients',clients);
app.use('/api/instructors',instructors);
app.use('/api/dashboard',dashboard);
app.use('/api/reports',reports);
app.use('/api/notifications',notifications);
app.use('/api/templates',templates);
app.use(notFound);
app.use(errorHandler);
export default app;
