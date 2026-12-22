import {Instructor,InstructorAssignment,FitnessGoal} from '../models/index.js';
import {assert} from '../utils/errors.js';
import {notify,notifyAdmins} from './notifications.js';

export function rankInstructors(rows){
  return [...rows].filter(i=>i.available&&i.active&&i.assignedCount<i.capacity)
    .sort((a,b)=>a.assignedCount/a.capacity-b.assignedCount/b.capacity || a.assignedCount-b.assignedCount || String(a._id).localeCompare(String(b._id)));
}
export async function endAssignment(client,session){
  if(!client.currentAssignment)return;
  const previous=await InstructorAssignment.findOneAndUpdate(
    {_id:client.currentAssignment,client:client._id,status:'active'},
    {$set:{status:'ended',endedAt:new Date()}},{session,new:true});
  if(previous){
    const updated=await Instructor.updateOne({_id:previous.instructor,assignedCount:{$gt:0}},{$inc:{assignedCount:-1}},{session});
    assert(updated.modifiedCount===1,409,'Assignment counter is inconsistent; review database');
    const instructor=await Instructor.findById(previous.instructor).session(session);
    if(instructor)await notify(instructor.user,'assignment','A client assignment has ended.',session);
  }
  client.currentAssignment=null;
}

// Call only inside a transaction. A write conflict triggers transaction retry.
export async function assignInstructor(client,session,requestedInstructorId=null){
  assert(client.active,409,'Client inactive');
  const goal=await FitnessGoal.findOne({_id:client.currentGoal,client:client._id,status:'active'}).session(session);
  assert(goal,409,'Confirm a fitness goal first');
  if(client.currentAssignment){
    const existing=await InstructorAssignment.findOne({_id:client.currentAssignment,status:'active'}).session(session);
    if(existing && (!requestedInstructorId || existing.instructor.equals(requestedInstructorId)))return existing;
    await endAssignment(client,session);
  }
  const filter={active:true,available:true,specializations:goal.type,$expr:{$lt:['$assignedCount','$capacity']}};
  if(requestedInstructorId)filter._id=requestedInstructorId;
  const candidates=rankInstructors(await Instructor.find(filter).session(session));
  if(requestedInstructorId)assert(candidates.length,409,'Instructor unavailable, at capacity or not specialized in this goal');
  let selected=null;
  for(const candidate of candidates){
    selected=await Instructor.findOneAndUpdate({...filter,_id:candidate._id},{$inc:{assignedCount:1}},{session,new:true});
    if(selected)break;
  }
  if(!selected){
    client.assignmentStatus='pending';
    await client.save({session});
    await notifyAdmins('A client is waiting for an instructor for '+goal.type+'.',session);
    return null;
  }
  const [assignment]=await InstructorAssignment.create([{
    client:client._id,instructor:selected._id,goal:goal._id,method:requestedInstructorId?'manual':'automatic'
  }],{session});
  client.currentAssignment=assignment._id;
  client.assignmentStatus='assigned';
  await client.save({session});
  await notify(client.user,'assignment','Your fitness instructor has been assigned.',session);
  await notify(selected.user,'assignment','A client has been assigned to you.',session);
  return assignment;
}
