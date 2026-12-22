import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {User,Instructor,InstructorAssignment,FitnessGoal} from '../models/index.js';
import {assert} from '../utils/errors.js';
import {paging,pageResult} from '../utils/pagination.js';

export async function create(req,res){
  const {name,email,password,phone,specializations,capacity,available,bio}=req.body;
  const passwordHash=await bcrypt.hash(password,12);
  const id=await mongoose.connection.transaction(async session=>{
    const [user]=await User.create([{name,email,phone,passwordHash,role:'instructor'}],{session});
    const [instructor]=await Instructor.create([{user:user._id,specializations,capacity,available,bio}],{session});
    return instructor._id;
  });
  res.status(201).json(await Instructor.findById(id).populate('user','name email phone active'));
}
export async function list(req,res){
  const page=paging(req.query),filter={};
  if(req.query.available==='true'||req.query.available==='false')filter.available=req.query.available==='true';
  if(req.query.active==='true'||req.query.active==='false')filter.active=req.query.active==='true';
  if(['weight_loss','weight_gain','maintain_weight'].includes(req.query.specialization))filter.specializations=req.query.specialization;
  const [items,total]=await Promise.all([Instructor.find(filter).populate('user','name email phone active').sort({createdAt:-1}).skip(page.skip).limit(page.limit),Instructor.countDocuments(filter)]);
  res.json(pageResult(items,total,page));
}
export async function detail(req,res){
  const instructor=await Instructor.findById(req.params.id).populate('user','name email phone active');
  assert(instructor,404,'Instructor not found');
  assert(req.user.role==='admin'||String(instructor.user._id)===String(req.user._id),403,'Access denied');
  res.json(instructor);
}
export async function edit(req,res){
  await mongoose.connection.transaction(async session=>{
    const instructor=await Instructor.findById(req.params.id).session(session);
    assert(instructor,404,'Instructor not found');
    const {name,phone,specializations,capacity,available,bio}=req.body;
    if(capacity!==undefined){
      assert(capacity>=instructor.assignedCount,409,'Capacity cannot be below assigned clients');
      instructor.capacity=capacity;
    }
    if(specializations!==undefined){
      const ids=await InstructorAssignment.find({instructor:instructor._id,status:'active'}).session(session).distinct('goal');
      const types=await FitnessGoal.find({_id:{$in:ids}}).session(session).distinct('type');
      assert(types.every(type=>specializations.includes(type)),409,'Reassign affected clients before removing specialization');
      instructor.specializations=specializations;
    }
    if(available!==undefined)instructor.available=available;
    if(bio!==undefined)instructor.bio=bio;
    await instructor.save({session});
    if(name!==undefined||phone!==undefined)await User.updateOne({_id:instructor.user},{$set:{...(name!==undefined&&{name}),...(phone!==undefined&&{phone})}},{session,runValidators:true});
  });
  res.json(await Instructor.findById(req.params.id).populate('user','name email phone active'));
}
export async function status(req,res){
  const {active}=req.body;
  await mongoose.connection.transaction(async session=>{
    const instructor=await Instructor.findById(req.params.id).session(session);
    assert(instructor,404,'Instructor not found');
    assert(active||instructor.assignedCount===0,409,'Reassign all clients before deactivating the instructor');
    instructor.active=active;
    if(!active)instructor.available=false;
    await instructor.save({session});
    await User.updateOne({_id:instructor.user},{$set:{active},...(!active?{$inc:{tokenVersion:1}}:{})},{session});
  });
  res.json(await Instructor.findById(req.params.id).populate('user','name email phone active'));
}
