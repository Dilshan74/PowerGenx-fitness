import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {env} from './config/env.js';
import auth from './routes/auth.routes.js';
import clients from './routes/client.routes.js';
import instructors from './routes/instructor.routes.js';
import dashboard from './routes/dashboard.routes.js';
import reports from './routes/report.routes.js';
import notifications from './routes/notification.routes.js';
import templates from './routes/template.routes.js';
import * as models from './models/index.js';
import {connectDB} from './config/db.js';
import {notFound,errorHandler} from './middleware/errors.js';

const app=express();
if (process.env.TRUST_PROXY === "1") {
    app.set("trust proxy", 1);
}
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
app.get('/api/health',async(req,res)=>{
 try{
  await connectDB();
  res.status(200).json({status:'ok'});
 }catch(error){
  console.error('Health check database connection failed:',error.message);
  res.status(503).json({status:'database_unavailable'});
 }
});
let modelsReadyPromise;
async function ensureModels(){
 if(!modelsReadyPromise){
  modelsReadyPromise=Promise.all(Object.values(models).map(model=>model.init()))
   .then(()=>undefined)
   .catch(error=>{
    modelsReadyPromise=undefined;
    throw error;
   });
 }
 await modelsReadyPromise;
}
app.use('/api',async(req,res,next)=>{
 try{
  await connectDB();
  await ensureModels();
  next();
 }catch(error){
  next(error);
 }
});
app.use('/api/auth',auth);
app.use('/api/clients',clients);
app.use('/api/instructors',instructors);
app.use('/api/dashboard',dashboard);
app.use('/api/reports',reports);
app.use('/api/notifications',notifications);
app.use('/api/templates',templates);
app.use(notFound);
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Power GenX Fitness API is running",
        status: "ok"
    });
});
app.use(errorHandler);
export default app;
