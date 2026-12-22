import { z } from 'zod';
export const objectId=z.string().regex(/^[0-9a-f]{24}$/i,'Invalid ID');
export const validate=schema=>(req,res,next)=>{req.body=schema.parse(req.body);next();};
export const validateId=(req,res,next)=>{objectId.parse(req.params.id);next();};
