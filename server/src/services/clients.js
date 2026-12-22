import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {User,Client,BMIRecord,FitnessGoal,InstructorAssignment,FitnessPlan,Instructor} from '../models/index.js';
import {calculateBMI,clientAge,summarizeMeasurements} from '../utils/bmi.js';
import {assert} from '../utils/errors.js';
import {clientAccess} from './access.js';
import {assignInstructor,endAssignment} from './assignment.js';
import {notify} from './notifications.js';
import {bmiRouting,normalizeIntake} from '../utils/assessment.js';
import {generateAndSavePlan,closePlan} from './plans.js';

export async function addMeasurement(client,body,actorId,session){
  assert(client.active,409,'Client inactive');
  const {weightKg,heightCm}=body;
  const calculated=calculateBMI(weightKg,heightCm);
  const routing=bmiRouting(calculated.category);
  const [record]=await BMIRecord.create([{client:client._id,recordedBy:actorId,weightKg,heightCm,...calculated,bmiRange:routing.range,routingSuggestion:routing.routingSuggestion}],{session});
  client.latestMeasurement=record._id;
  await client.save({session});
  return record;
}
// Recalculate the route after each measurement; keep confirmation if its goal still matches.
export async function syncGoal(client,measurement,actorId,session,confirmation=null){
  let goal=await FitnessGoal.findOne({_id:client.currentGoal,client:client._id,status:'active'}).session(session);
  const type=confirmation?.type??bmiRouting(measurement.category).routingSuggestion;
  if(goal?.type===type){
    if(confirmation&&goal.confirmationStatus!=='confirmed'){
      goal.confirmationStatus='confirmed';goal.basis='client_confirmed';
      goal.confirmedBy=actorId;goal.confirmedAt=new Date();goal.note=confirmation.note;
      await goal.save({session});
    }
    return goal;
  }
  await endAssignment(client,session);
  if(goal)await FitnessGoal.updateOne({_id:goal._id},{$set:{status:'replaced',endedAt:new Date()}},{session});
  [goal]=await FitnessGoal.create([{
    client:client._id,type,confirmationStatus:confirmation?'confirmed':'provisional',
    basis:confirmation?'client_confirmed':'bmi_routing',confirmedBy:confirmation?actorId:null,
    confirmedAt:confirmation?new Date():null,note:confirmation?.note??'BMI screening consultation route; not a prescribed weight change.'
  }],{session});
  client.currentGoal=goal._id;
  client.assignmentStatus='pending';
  await client.save({session});
  return goal;
}
export async function assignmentInfo(assignment,session){
  if(!assignment)return null;
  const instructor=await Instructor.findById(assignment.instructor).select('user specializations capacity assignedCount').populate('user','name').session(session);
  return instructor?{id:instructor._id,name:instructor.user?.name,specializations:instructor.specializations}:null;
}
export async function runAssessment(client,measurement,actorId,session,confirmation=null){
  const goal=await syncGoal(client,measurement,actorId,session,confirmation);
  const assignment=await assignInstructor(client,session);
  const plan=await generateAndSavePlan(client,measurement,goal,actorId,session);
  return {routing:bmiRouting(measurement.category),goal,assignment,assignedInstructor:await assignmentInfo(assignment,session),assignmentStatus:client.assignmentStatus,plan};
}
async function ensureBmiGoalIsCurrent(clientId){
  const snapshot=await Client.findById(clientId).select('active latestMeasurement currentGoal').populate('latestMeasurement','category').populate('currentGoal','type').lean();
  if(!snapshot?.active||!snapshot.latestMeasurement)return;
  const expected=bmiRouting(snapshot.latestMeasurement.category).routingSuggestion;
  if(snapshot.currentGoal?.type===expected)return;
  await mongoose.connection.transaction(async session=>{
    const client=await Client.findById(clientId).session(session);
    if(!client?.active||!client.latestMeasurement)return;
    const measurement=await BMIRecord.findById(client.latestMeasurement).session(session);
    if(!measurement)return;
    const currentGoal=await FitnessGoal.findOne({client:client._id,status:'active'}).session(session);
    if(currentGoal?.type===bmiRouting(measurement.category).routingSuggestion)return;
    await runAssessment(client,measurement,client.user,session);
  });
}
export async function registerClient(data,actorId=null){
  const passwordHash=await bcrypt.hash(data.password,12);
  return mongoose.connection.transaction(async session=>{
    const [user]=await User.create([{name:data.name,email:data.email,phone:data.phone,passwordHash,role:'client'}],{session});
    const [client]=await Client.create([{user:user._id,dateOfBirth:data.dateOfBirth?new Date(data.dateOfBirth+'T00:00:00Z'):null,reportedAge:data.age??null,ageReportedAt:data.age===undefined?null:new Date(),gender:data.gender,intake:normalizeIntake(data.intake)}],{session});
    const measurement=await addMeasurement(client,data,actorId||user._id,session);
    const assessment=await runAssessment(client,measurement,actorId||user._id,session,data.goalConfirmation??null);
    return {id:client._id,user:{id:user._id,name:user.name,email:user.email,role:user.role},age:clientAge(client),ageSource:client.dateOfBirth?'date_of_birth':'reported',gender:client.gender,measurement,...assessment};
  });
}
export function clientQuery(q){
  return q.populate('user','name email phone active').populate('latestMeasurement')
    .populate('currentGoal').populate({path:'currentAssignment',populate:{path:'instructor',select:'user specializations available active',populate:{path:'user',select:'name phone active'}}});
}
export async function clientDetail(id){
  await ensureBmiGoalIsCurrent(id);
  const doc=await clientQuery(Client.findById(id)).populate('currentPlan').lean();
  assert(doc,404,'Client not found');
  return {...doc,age:clientAge(doc),ageSource:doc.dateOfBirth?'date_of_birth':'reported',routing:doc.latestMeasurement?bmiRouting(doc.latestMeasurement.category):null};
}
export async function progress(id){
  // Use chronological order with deterministic ties and return only the latest 100 chart points.
  const filter={client:id};
  const [initial,latest,previous,rawHistory,total]=await Promise.all([
    BMIRecord.findOne(filter).sort({measuredAt:1,_id:1}).lean(),
    BMIRecord.findOne(filter).sort({measuredAt:-1,_id:-1}).lean(),
    BMIRecord.findOne(filter).sort({measuredAt:-1,_id:-1}).skip(1).lean(),
    BMIRecord.find(filter).sort({measuredAt:-1,_id:-1}).limit(100).lean(),
    BMIRecord.countDocuments(filter)
  ]);
  const summary=summarizeMeasurements([initial,latest].filter(Boolean));
  return {...summary,previous,history:rawHistory.reverse(),total};
}
export async function confirmGoal(actor,id,data){
  return mongoose.connection.transaction(async session=>{
    const client=await clientAccess(actor,id,session);
    assert(client.active,409,'Client inactive');
    const measurement=await BMIRecord.findById(client.latestMeasurement).session(session);
    assert(measurement,409,'Record a measurement first');
    const result=await runAssessment(client,measurement,actor._id,session,data);
    await notify(client.user,'goal','Your agreed fitness goal has been confirmed.',session);
    return result;
  });
}
export async function refreshAssessment(actor,id,intake=null){
  return mongoose.connection.transaction(async session=>{
    const client=await clientAccess(actor,id,session);
    assert(client.active,409,'Client inactive');
    if(intake){
      client.intake={...normalizeIntake(client.intake),...intake};
      await client.save({session});
    }
    const measurement=await BMIRecord.findById(client.latestMeasurement).session(session);
    assert(measurement,409,'Record a measurement first');
    return runAssessment(client,measurement,actor._id,session);
  });
}
export async function setClientActive(actor,id,active){
  return mongoose.connection.transaction(async session=>{
    const client=await clientAccess(actor,id,session);
    if(client.active===active)return {active,assignmentStatus:client.assignmentStatus};
    if(!active){
      await endAssignment(client,session);
      if(client.currentGoal)await FitnessGoal.updateOne({_id:client.currentGoal,status:'active'},{$set:{status:'closed',endedAt:new Date()}},{session});
      client.currentGoal=null;
      await closePlan(client,session,'closed');
    }
    client.active=active;
    client.assignmentStatus=active?'awaiting_goal':'inactive';
    await client.save({session});
    await User.updateOne({_id:client.user},{$set:{active},...(!active?{$inc:{tokenVersion:1}}:{})},{session});
    if(active&&client.latestMeasurement){
      const measurement=await BMIRecord.findById(client.latestMeasurement).session(session);
      if(measurement)await runAssessment(client,measurement,actor._id,session);
    }
    return {active,assignmentStatus:client.assignmentStatus};
  });
}
