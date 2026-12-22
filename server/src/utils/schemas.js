import {z} from 'zod';
import {adultAge} from './bmi.js';
import {objectId} from '../middleware/validate.js';

import {goalTypes} from './assessment.js';
export {goalTypes};
export const intakeSchema=z.object({
  dietPattern:z.enum(['not_specified','omnivore','vegetarian','vegan']).optional(),
  foodAllergyStatus:z.enum(['not_answered','none_reported','reported']).optional(),
  healthScreenStatus:z.enum(['not_answered','no_reported_concerns','requires_review']).optional(),
  activityExperience:z.enum(['not_specified','beginner','regular']).optional()
}).strict();
export const goalSchema=z.object({type:z.enum(goalTypes),confirmed:z.literal(true),note:z.string().trim().max(1000).default('')}).strict();
export const exerciseReviewSchema=z.object({note:z.string().trim().min(1).max(1000)}).strict();
export const password=z.string().min(12).max(72).refine(s=>Buffer.byteLength(s,'utf8')<=72,'Password exceeds bcrypt 72-byte limit');
const email=z.string().trim().email().max(254).transform(s=>s.toLowerCase());
const name=z.string().trim().min(2).max(100);
const phone=z.string().trim().max(30).default('');
const dob=z.string().regex(/^\d{4}-\d{2}-\d{2}$/,'Use YYYY-MM-DD')
  .refine(s=>{const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===s&&adultAge(d)>=20&&adultAge(d)<=120;},'Date of birth must be valid and age 20–120');
export const loginSchema=z.object({email,password:z.string().min(1).max(72)}).strict();
const clientRegistrationShape={
  name,email,password,phone,dateOfBirth:dob.optional(),age:z.number().int().min(20).max(120).optional(),gender:z.enum(['male','female','other','prefer_not_to_say']).default('prefer_not_to_say'),
  weightKg:z.number().finite().min(1).max(700),heightCm:z.number().finite().min(30).max(300),
  intake:intakeSchema.optional(),goalConfirmation:goalSchema.optional()
};
const validClientAgeInput=d=>(d.age!==undefined)!==(d.dateOfBirth!==undefined);
export const createClientSchema=z.object(clientRegistrationShape).strict().refine(validClientAgeInput,'Provide either age or dateOfBirth, not both');
export const profileSchema=z.object({name:name.optional(),phone:phone.optional()}).strict();
export const clientEditSchema=z.object({name:name.optional(),phone:phone.optional(),dateOfBirth:dob.optional(),age:z.number().int().min(20).max(120).optional(),gender:z.enum(['male','female','other','prefer_not_to_say']).optional()}).strict().refine(d=>d.age===undefined||d.dateOfBirth===undefined,'Provide age or dateOfBirth, not both');
export const instructorCreateSchema=z.object({name,email,password,phone,specializations:z.array(z.enum(goalTypes)).min(1).max(3).transform(v=>[...new Set(v)]),capacity:z.number().int().min(1).max(500),available:z.boolean().default(true),bio:z.string().trim().max(1000).default('')}).strict();
export const instructorEditSchema=z.object({name:name.optional(),phone:phone.optional(),specializations:z.array(z.enum(goalTypes)).min(1).max(3).transform(v=>[...new Set(v)]).optional(),capacity:z.number().int().min(1).max(500).optional(),available:z.boolean().optional(),bio:z.string().trim().max(1000).optional()}).strict();
export const measurementSchema=z.object({weightKg:z.number().finite().min(1).max(700),heightCm:z.number().finite().min(30).max(300)}).strict();
export const assignmentSchema=z.object({instructorId:objectId.optional()}).strict();
export const statusSchema=z.object({active:z.boolean()}).strict();
export const feedbackSchema=z.object({message:z.string().trim().min(1).max(2000)}).strict();
export const passwordChangeSchema=z.object({currentPassword:z.string().min(1).max(72),newPassword:password}).strict();
