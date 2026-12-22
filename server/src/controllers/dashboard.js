import {Client,Instructor,InstructorAssignment,FitnessGoal,BMIRecord,Notification,Feedback} from '../models/index.js';
import {clientDetail,progress} from '../services/clients.js';
import {assert} from '../utils/errors.js';
import {clientAge} from '../utils/bmi.js';

const counts=rows=>Object.fromEntries(rows.map(r=>[r._id,r.count]));
export async function adminSummary(){
  const [totalClients,activeClients,totalInstructors,activeInstructors,pendingAssignments,awaitingGoals,goalRows,bmiRows,workload,registrations,provisionalRows]=await Promise.all([
    Client.countDocuments(),Client.countDocuments({active:true}),Instructor.countDocuments(),Instructor.countDocuments({active:true}),
    Client.countDocuments({active:true,assignmentStatus:'pending'}),Client.countDocuments({active:true,assignmentStatus:'awaiting_goal'}),
    FitnessGoal.aggregate([{$match:{status:'active',confirmationStatus:{$ne:'provisional'}}},{$group:{_id:'$type',count:{$sum:1}}}]),
    Client.aggregate([{$match:{active:true}},{$lookup:{from:BMIRecord.collection.name,localField:'latestMeasurement',foreignField:'_id',as:'measurement'}},{$unwind:'$measurement'},{$group:{_id:'$measurement.category',count:{$sum:1}}}]),
    Instructor.find({active:true}).populate('user','name').select('user specializations capacity assignedCount available').lean(),
    Client.aggregate([{$group:{_id:{$dateToString:{format:'%Y-%m',date:'$createdAt'}},count:{$sum:1}}},{$sort:{_id:1}}]),
    FitnessGoal.aggregate([{$match:{status:'active',confirmationStatus:'provisional'}},{$group:{_id:'$type',count:{$sum:1}}}])
  ]);
  return {totalClients,activeClients,totalInstructors,activeInstructors,pendingAssignments,awaitingGoals,fitnessGoals:counts(goalRows),provisionalRouting:counts(provisionalRows),bmiCategories:counts(bmiRows),instructorWorkload:workload.map(i=>({...i,workloadPercent:Math.round(i.assignedCount/i.capacity*100)})),monthlyRegistrations:registrations.map(r=>({month:r._id,count:r.count}))};
}
export async function admin(req,res){res.json(await adminSummary());}
export async function client(req,res){
  const profile=await Client.findOne({user:req.user._id,active:true});
  assert(profile,404,'Client profile missing');
  const [details,measurements,feedback,unreadNotifications]=await Promise.all([
    clientDetail(profile._id),progress(profile._id),Feedback.find({client:profile._id}).sort({createdAt:-1}).limit(5).populate({path:'instructor',select:'user',populate:{path:'user',select:'name'}}),Notification.countDocuments({user:req.user._id,readAt:null})
  ]);
  res.json({profile:details,progress:measurements,recentFeedback:feedback,unreadNotifications});
}
export async function instructor(req,res){
  const profile=await Instructor.findOne({user:req.user._id,active:true}).populate('user','name email phone');
  assert(profile,404,'Instructor profile missing');
  const [totalAssignments,unreadNotifications,latestAssignments]=await Promise.all([
    InstructorAssignment.countDocuments({instructor:profile._id,status:'active'}),
    Notification.countDocuments({user:req.user._id,readAt:null}),
    InstructorAssignment.find({instructor:profile._id,status:'active'}).sort({assignedAt:-1}).limit(5).populate({path:'client',select:'user latestMeasurement currentGoal assignmentStatus',populate:[{path:'user',select:'name'},{path:'latestMeasurement'},{path:'currentGoal'}]})
  ]);
  res.json({profile,totalAssignments,availableSlots:Math.max(0,profile.capacity-profile.assignedCount),latestAssignments,unreadNotifications});
}
function csvCell(value){
  let s=String(value??'');
  if(/^[\s]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
export async function exportClients(req,res){
  const rows=await Client.find().sort({createdAt:-1}).limit(10001).populate('user','name email').populate('latestMeasurement').populate('currentGoal').populate({path:'currentAssignment',populate:{path:'instructor',populate:{path:'user',select:'name'}}}).lean();
  assert(rows.length<=10000,413,'CSV export is limited to 10,000 clients');
  const data=[['Client ID','Name','Email','Age','Weight kg','Height cm','BMI','BMI Category','Fitness Goal / Route','Goal Confirmation','Instructor','Assignment Status']];
  for(const c of rows)data.push([c._id,c.user?.name,c.user?.email,clientAge(c),c.latestMeasurement?.weightKg,c.latestMeasurement?.heightCm,c.latestMeasurement?.bmi?.toFixed(2),c.latestMeasurement?.category,c.currentGoal?.type,c.currentGoal?.confirmationStatus??(c.currentGoal?'confirmed':''),c.currentAssignment?.instructor?.user?.name,c.assignmentStatus]);
  res.setHeader('Content-Type','text/csv; charset=utf-8');
  res.setHeader('Content-Disposition','attachment; filename="power-genx-fitness-clients.csv"');
  res.send('\uFEFF'+data.map(row=>row.map(csvCell).join(',')).join('\r\n'));
}
