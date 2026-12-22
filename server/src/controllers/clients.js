import mongoose from 'mongoose';
import {User,Client,Instructor,BMIRecord,FitnessGoal,InstructorAssignment,Feedback,FitnessPlan,DietTemplate,ExerciseTemplate} from '../models/index.js';
import {registerClient,clientDetail,clientQuery,progress,confirmGoal,addMeasurement,setClientActive,runAssessment,refreshAssessment,assignmentInfo} from '../services/clients.js';
import {clientAccess} from '../services/access.js';
import {assignInstructor} from '../services/assignment.js';
import {notify} from '../services/notifications.js';
import {generateAndSavePlan} from '../services/plans.js';
import {calculateSessionDurations} from '../services/templates.js';
import {clientAge} from '../utils/bmi.js';
import {paging,pageResult,escapeRegex} from '../utils/pagination.js';
import {assert} from '../utils/errors.js';
export async function create(req,res){res.status(201).json(await registerClient(req.body,req.user._id));}
export async function list(req,res){
  const page=paging(req.query),filter={};
  if(req.user.role==='instructor'){
    const instructor=await Instructor.findOne({user:req.user._id,active:true});
    assert(instructor,403,'Instructor unavailable');
    const assignments=await InstructorAssignment.find({instructor:instructor._id,status:'active'}).select('client');
    filter._id={$in:assignments.map(a=>a.client)};
  }
  if(req.query.active==='true'||req.query.active==='false')filter.active=req.query.active==='true';
  if(['awaiting_goal','pending','assigned','inactive'].includes(req.query.assignmentStatus))filter.assignmentStatus=req.query.assignmentStatus;
  if(typeof req.query.search==='string'&&req.query.search.trim()){
    const pattern=new RegExp(escapeRegex(req.query.search.trim().slice(0,100)),'i');
    const userIds=await User.find({role:'client',$or:[{name:pattern},{email:pattern}]}).distinct('_id');
    filter.user={$in:userIds};
  }
  const [items,total]=await Promise.all([clientQuery(Client.find(filter).sort({createdAt:-1}).skip(page.skip).limit(page.limit)).lean(),Client.countDocuments(filter)]);
  res.json(pageResult(items.map(c=>({...c,age:clientAge(c)})),total,page));
}
export async function detail(req,res){
  await clientAccess(req.user,req.params.id);
  res.json(await clientDetail(req.params.id));
}
export async function edit(req,res){
  await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const {name,phone,dateOfBirth,age,gender}=req.body;
    if(name!==undefined||phone!==undefined)await User.updateOne({_id:client.user},{$set:{...(name!==undefined&&{name}),...(phone!==undefined&&{phone})}},{session,runValidators:true});
    if(dateOfBirth!==undefined){client.dateOfBirth=new Date(dateOfBirth+'T00:00:00Z');client.reportedAge=null;client.ageReportedAt=null;}
    if(age!==undefined){client.dateOfBirth=null;client.reportedAge=age;client.ageReportedAt=new Date();}
    if(gender!==undefined)client.gender=gender;
    await client.save({session});
  });
  res.json(await clientDetail(req.params.id));
}
export async function status(req,res){res.json(await setClientActive(req.user,req.params.id,req.body.active));}
export async function measurement(req,res){
  const result=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    // The actor may be a staff member or the client recording their own measurement.
    const record=await addMeasurement(client,req.body,req.user._id,session);
    await notify(client.user,'measurement','A new BMI measurement was recorded.',session);
    const assessment=await runAssessment(client,record,req.user._id,session);
    return {measurement:record,...assessment};
  });
  res.status(201).json(result);
}
export async function history(req,res){
  await clientAccess(req.user,req.params.id);
  const page=paging(req.query),filter={client:req.params.id};
  const [items,total]=await Promise.all([BMIRecord.find(filter).sort({measuredAt:-1,_id:-1}).skip(page.skip).limit(page.limit).lean(),BMIRecord.countDocuments(filter)]);
  res.json(pageResult(items,total,page));
}
export async function getProgress(req,res){await clientAccess(req.user,req.params.id);res.json(await progress(req.params.id));}
export async function goal(req,res){res.json(await confirmGoal(req.user,req.params.id,req.body));}
export async function goalHistory(req,res){
  await clientAccess(req.user,req.params.id);
  const page=paging(req.query),filter={client:req.params.id};
  const [items,total]=await Promise.all([FitnessGoal.find(filter).sort({createdAt:-1}).skip(page.skip).limit(page.limit),FitnessGoal.countDocuments(filter)]);
  res.json(pageResult(items,total,page));
}
export async function assign(req,res){
  const result=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const previous=String(client.currentAssignment??'');
    const assignment=await assignInstructor(client,session,req.body.instructorId??null);
    if(assignment&&previous!==String(assignment._id)){
      const measurement=await BMIRecord.findById(client.latestMeasurement).session(session);
      const goal=await FitnessGoal.findById(client.currentGoal).session(session);
      await generateAndSavePlan(client,measurement,goal,req.user._id,session);
    }
    return {assignment,assignedInstructor:await assignmentInfo(assignment,session),assignmentStatus:client.assignmentStatus};
  });
  res.json(result);
}
export async function assignmentHistory(req,res){
  await clientAccess(req.user,req.params.id);
  const page=paging(req.query),filter={client:req.params.id};
  const [items,total]=await Promise.all([InstructorAssignment.find(filter).populate({path:'instructor',select:'user specializations',populate:{path:'user',select:'name'}}).sort({assignedAt:-1}).skip(page.skip).limit(page.limit),InstructorAssignment.countDocuments(filter)]);
  res.json(pageResult(items,total,page));
}
export async function addFeedback(req,res){
  const result=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const instructor=await Instructor.findOne({user:req.user._id,active:true}).session(session);
    const [feedback]=await Feedback.create([{client:client._id,instructor:instructor._id,message:req.body.message}],{session});
    await notify(client.user,'feedback','Your instructor added new feedback.',session);
    return feedback;
  });
  res.status(201).json(result);
}
export async function feedback(req,res){
  await clientAccess(req.user,req.params.id);
  const page=paging(req.query),filter={client:req.params.id};
  const [items,total]=await Promise.all([Feedback.find(filter).populate({path:'instructor',select:'user',populate:{path:'user',select:'name'}}).sort({createdAt:-1}).skip(page.skip).limit(page.limit),Feedback.countDocuments(filter)]);
  res.json(pageResult(items,total,page));
}

export async function intake(req,res){res.json(await refreshAssessment(req.user,req.params.id,req.body));}
export async function regeneratePlan(req,res){res.json(await refreshAssessment(req.user,req.params.id));}
export async function currentPlan(req,res){
  const client=await clientAccess(req.user,req.params.id);
  const plan=await FitnessPlan.findOne({_id:client.currentPlan,client:client._id,status:'current'});
  assert(plan,404,'No current plan. Regenerate via the plan endpoint.');
  res.json(plan);
}
export async function planHistory(req,res){
  await clientAccess(req.user,req.params.id);
  const page=paging(req.query),filter={client:req.params.id};
  const [items,total]=await Promise.all([FitnessPlan.find(filter).sort({createdAt:-1}).skip(page.skip).limit(page.limit),FitnessPlan.countDocuments(filter)]);
  res.json(pageResult(items,total,page));
}
export async function exerciseReview(req,res){
  const plan=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const current=await FitnessPlan.findOne({_id:client.currentPlan,client:client._id,status:'current'}).session(session);
    assert(current,404,'No current plan');
    assert(['activity_draft','approved'].includes(current.exercisePlan.status),409,'Complete screening and obtain appropriate review first');
    // Recording instructor feedback is not medical clearance and does not approve the diet.
    current.exerciseReview={reviewedBy:req.user._id,reviewedAt:new Date(),note:req.body.note};
    await current.save({session});
    return current;
  });
  res.json(plan);
}
export async function assignPlanTemplates(req,res){
  const plan=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const measurement=await BMIRecord.findById(client.latestMeasurement).session(session);
    const goal=await FitnessGoal.findById(client.currentGoal).session(session);
    const overrides={};
    if(req.body.dietTemplateId){
      const dt=await DietTemplate.findById(req.body.dietTemplateId).session(session);
      assert(dt&&dt.active,404,'Diet template not found');
      assert(dt.approved,409,'Diet template must be dietitian-approved before assigning');
      overrides.dietTemplate=dt;
    }
    if(req.body.exerciseTemplateId){
      const et=await ExerciseTemplate.findById(req.body.exerciseTemplateId).session(session);
      assert(et&&et.active,404,'Exercise template not found');
      overrides.exerciseTemplate=et;
    }
    const created=await generateAndSavePlan(client,measurement,goal,req.user._id,session,overrides);
    await notify(client.user,'plan','Your fitness plan templates were updated.',session);
    return created;
  });
  res.json(plan);
}
export async function dietReview(req,res){
  const plan=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const current=await FitnessPlan.findOne({_id:client.currentPlan,client:client._id,status:'current'}).session(session);
    assert(current,404,'No current plan');
    const approved=Boolean(req.body.approved??true);
    current.dietPlan.dietitianReview={reviewedBy:req.user._id,reviewedAt:new Date(),note:req.body.note||'',approved};
    if(approved&&current.dietPlan.mealSchedule?.length){
      current.dietPlan.status='approved';
      current.nutritionAssessment={status:'dietitian_approved',note:req.body.note||'Approved by qualified review',reviewedBy:req.user._id,reviewedAt:new Date()};
    }
    if(approved&&current.exercisePlan?.status==='approved'){current.reviewStatus='approved';}
    await current.save({session});
    return current;
  });
  res.json(plan);
}
export async function updateExerciseCalendar(req,res){
  const plan=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const current=await FitnessPlan.findOne({_id:client.currentPlan,client:client._id,status:'current'}).session(session);
    assert(current,404,'No current plan');
    if(req.body.addRestDayAfterCycleDay!==undefined){
      const afterDay=Number(req.body.addRestDayAfterCycleDay);
      const restEx=[
        {name:'Gentle outdoor walk',category:'recovery',targetMuscle:'Full body & circulation',sets:1,reps:'Continuous',durationMin:20,restSeconds:0,equipment:'None',instructions:'Easy pace recovery walk.',alternatives:[],completed:false,completedAt:null},
        {name:'Full-body stretching',category:'mobility',targetMuscle:'Hips, back & shoulders',sets:1,reps:'30 sec holds',durationMin:10,restSeconds:0,equipment:'Mat',instructions:'Focus on breathing and sleep recovery.',alternatives:[],completed:false,completedAt:null}
      ];
      const idx=current.exercisePlan.cycleDays.findIndex(d=>d.cycleDay===afterDay);
      const insertAt=idx>=0?idx+1:current.exercisePlan.cycleDays.length;
      const durations=calculateSessionDurations({warmupMin:0,cooldownMin:0,exercises:restEx});
      current.exercisePlan.cycleDays.splice(insertAt,0,{cycleDay:insertAt+1,dayType:'rest_recovery',title:'Rest and Recovery (Instructor Added)',...durations,exercises:restEx});
      current.exercisePlan.cycleDays.forEach((d,i)=>{d.cycleDay=i+1;});
    }else if(Array.isArray(req.body.cycleDays)){
      current.exercisePlan.cycleDays=req.body.cycleDays.map((d,i)=>{
        const exercises=(d.exercises||[]).map(e=>({
          ...(e._id?{_id:e._id}:{}),
          name:e.name,category:e.category||'strength',targetMuscle:e.targetMuscle||'General',
          sets:Number(e.sets??3),reps:String(e.reps??'10–12'),durationMin:Number(e.durationMin??5),
          restSeconds:Number(e.restSeconds??60),equipment:e.equipment||'Bodyweight',instructions:e.instructions||'',
          imageUrl:e.imageUrl||'',alternatives:Array.isArray(e.alternatives)?e.alternatives:[],
          completed:Boolean(e.completed),completedAt:e.completedAt||null
        }));
        const durations=calculateSessionDurations({warmupMin:d.warmupMin??0,cooldownMin:d.cooldownMin??0,exercises});
        return {cycleDay:i+1,dayType:d.dayType||'gym_workout_a',title:d.title||`Day ${i+1}`,...durations,exercises};
      });
    }
    current.exercisePlan.weeklySchedule=Array.from({length:7},(_,i)=>{
      const c=current.exercisePlan.cycleDays[i%current.exercisePlan.cycleDays.length];
      return {day:i+1,focus:`${c.title} (${c.totalDurationMin} min)`,activities:(c.exercises||[]).map(e=>e.sets>0?`${e.name} — ${e.sets}×${e.reps}, ${e.durationMin} min (rest ${e.restSeconds}s)`:`${e.name} — ${e.durationMin} min`)};
    });
    await current.save({session});
    return current;
  });
  res.json(plan);
}
export async function toggleExerciseComplete(req,res){
  const plan=await mongoose.connection.transaction(async session=>{
    const client=await clientAccess(req.user,req.params.id,session);
    const current=await FitnessPlan.findOne({_id:client.currentPlan,client:client._id,status:'current'}).session(session);
    assert(current,404,'No current plan');
    let found=null;
    for(const day of current.exercisePlan.cycleDays||[]){
      const ex=(day.exercises||[]).find(e=>String(e._id)===String(req.params.exerciseId));
      if(ex){found=ex;break;}
    }
    assert(found,404,'Exercise not found in current plan');
    const next=req.body.completed!==undefined?Boolean(req.body.completed):!found.completed;
    found.completed=next;
    found.completedAt=next?new Date():null;
    await current.save({session});
    return current;
  });
  res.json(plan);
}
