import {Client,Instructor,InstructorAssignment} from '../models/index.js';
import {assert} from '../utils/errors.js';

export async function clientAccess(user,id,session=null){
  const client=await Client.findById(id).session(session);
  assert(client,404,'Client not found');
  if(user.role==='admin')return client;
  assert(client.active,403,'Client inactive');
  if(user.role==='client')assert(client.user.equals(user._id),403,'Not your client profile');
  else if(user.role==='instructor'){
    const instructor=await Instructor.findOne({user:user._id,active:true}).session(session);
    assert(instructor,403,'Instructor inactive');
    const assignment=await InstructorAssignment.exists({client:client._id,instructor:instructor._id,status:'active'}).session(session);
    assert(assignment,403,'Client is not assigned to you');
  } else assert(false,403,'Access denied');
  return client;
}
