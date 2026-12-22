import {calculateBMI} from './bmi';
import {bmiRouting,normalizeIntake} from './assessment';
import {generatePlanDraft} from './planGenerator';
const stamp=(d=0)=>new Date(Date.now()-d*86400000).toISOString();
const id=()=>Math.random().toString(36).slice(2,12);
const types=['weight_gain','weight_loss','maintain_weight'];
const clearIntake={dietPattern:'omnivore',foodAllergyStatus:'none_reported',healthScreenStatus:'no_reported_concerns',activityExperience:'beginner'};
function measurement(cid,w,h,ago=0){const a=calculateBMI(w,h),r=bmiRouting(a.category);return {_id:id(),client:cid,weightKg:w,heightCm:h,...a,bmiRange:r.range,routingSuggestion:r.routingSuggestion,measuredAt:stamp(ago)}}
const mockUser=(name,email,role,uid)=>({_id:uid||id(),name,email,phone:'',role,active:true});
const instructors=[
 {_id:'i1',user:mockUser('Nimal Perera','nimal@demo.example','instructor','ui1'),specializations:['weight_loss','maintain_weight'],capacity:12,assignedCount:0,active:true,available:true,bio:'Strength and movement coaching'},
 {_id:'i2',user:mockUser('Saman Fernando','saman@demo.example','instructor','ui2'),specializations:['weight_gain','weight_loss'],capacity:10,assignedCount:0,active:true,available:true,bio:'Resistance training and technique'},
 {_id:'i3',user:mockUser('Amal Silva','amal@demo.example','instructor','ui3'),specializations:['maintain_weight','weight_gain'],capacity:10,assignedCount:0,active:true,available:true,bio:'Mobility and general fitness'},
 {_id:'i4',user:mockUser('Tharushi Jayasinghe','tharushi@demo.example','instructor','ui4'),specializations:['weight_loss'],capacity:8,assignedCount:0,active:true,available:false,bio:'Fitness assessment and conditioning'}
];
const initial=[
 ['c1','Kasun Perera',24,'male',175,[80,79,78,77,75],'weight_loss','i1'],
 ['c2','Amali Fernando',25,'female',164,[52,53],'maintain_weight','i1'],
 ['c3','Dilshan Silva',23,'male',178,[55,56],'weight_gain','i2'],
 ['c4','Nethmi Jayasinghe',27,'female',162,[72,71],'weight_loss','i2'],
 ['c5','Kavindu Bandara',29,'male',180,[74,74],'maintain_weight','i3'],
 ['c6','Hiruni Ranasinghe',26,'female',168,[70,70],null,null],
 ['c7','Chamath De Silva',31,'male',183,[76,77],'maintain_weight','i3'],
 ['c8','Sanduni Wijesiri',25,'female',170,[64,65],'maintain_weight','i1']
];
let db={clients:[],instructors,notifications:[{_id:'n1',type:'assignment',message:'New instructor assignment recorded.',createdAt:stamp(1),readAt:null},{_id:'n2',type:'measurement',message:'Measurement history updated.',createdAt:stamp(3),readAt:null}]};
function newPlan(c){const previous=c.plans?.[0];if(previous?.status==='current')previous.status='superseded';const p={_id:id(),client:c._id,status:'current',createdAt:stamp(),...generatePlanDraft({measurement:c.latestMeasurement,goal:c.currentGoal,intake:c.intake}),exerciseReview:{note:'',reviewedAt:null}};c.plans||=[];c.plans.unshift(p);c.currentPlan=p;return p}
function assign(c,requested){let i=c.currentAssignment?.instructor;if(i&&(!requested||requested===i._id))return c.currentAssignment;if(i){const old=db.instructors.find(x=>x._id===i._id);if(old)old.assignedCount=Math.max(0,old.assignedCount-1);c.currentAssignment=null}const candidates=db.instructors.filter(x=>x.active&&x.available&&x.specializations.includes(c.currentGoal.type)&&x.assignedCount<x.capacity&&(!requested||x._id===requested)).sort((a,b)=>a.assignedCount/a.capacity-b.assignedCount/b.capacity);if(!candidates.length){c.assignmentStatus='pending';return null}
 i=candidates[0];i.assignedCount++;c.assignmentStatus='assigned';c.currentAssignment={_id:id(),instructor:i,method:requested?'manual':'automatic',assignedAt:stamp(),status:'active'};return c.currentAssignment}
for(const [cid,name,age,gender,h,weights,confirmed,ins] of initial){
 const history=weights.map((w,j)=>measurement(cid,w,h,(weights.length-1-j)*10)),last=history.at(-1);
 const c={_id:cid,user:mockUser(name,name.toLowerCase().replace(/ /g,'.')+'@demo.example','client','u'+cid),age,gender,active:true,latestMeasurement:last,history,createdAt:stamp(40),intake:clearIntake,plans:[],feedback:[{_id:id(),message:'Measurement review is scheduled with your trainer.',createdAt:stamp(2)}],currentGoal:{_id:id(),type:confirmed||bmiRouting(last.category).routingSuggestion,confirmationStatus:confirmed?'confirmed':'provisional',createdAt:stamp(40)},assignmentStatus:'pending'};
 if(ins){const i=instructors.find(x=>x._id===ins);i.assignedCount++;c.currentAssignment={_id:id(),instructor:i,method:'automatic',status:'active',assignedAt:stamp(29)};c.assignmentStatus='assigned'}
 newPlan(c);db.clients.push(c)
}
export const demoProfiles={admin:{id:'admin',name:'Power GenX Admin',role:'admin',email:'admin@demo.example'},client:{id:'uc1',name:'Kasun Perera',role:'client',profileId:'c1',email:'kasun@demo.example'},instructor:{id:'ui1',name:'Nimal Perera',role:'instructor',profileId:'i1',email:'nimal@demo.example'}};
const page=(items,q)=>{const limit=Number(q.get('limit')||20),p=Number(q.get('page')||1);return {items:items.slice((p-1)*limit,p*limit),total:items.length,page:p,limit,pages:Math.ceil(items.length/limit)}}
const progress=c=>({initial:c.history[0],current:c.history.at(-1),previous:c.history.at(-2),history:c.history,total:c.history.length,bmiChange:c.history.at(-1).bmi-c.history[0].bmi,weightChangeKg:c.history.at(-1).weightKg-c.history[0].weightKg});
function result(c){return {id:c._id,measurement:c.latestMeasurement,routing:bmiRouting(c.latestMeasurement.category),goal:c.currentGoal,assignment:c.currentAssignment,assignmentStatus:c.assignmentStatus,assignedInstructor:c.currentAssignment?{name:c.currentAssignment.instructor.user.name,id:c.currentAssignment.instructor._id}:null,plan:c.currentPlan}}
function counts(items,fn){return items.reduce((o,x)=>(o[fn(x)]=(o[fn(x)]||0)+1,o),{})}
function summary(){return {totalClients:db.clients.length,activeClients:db.clients.filter(c=>c.active).length,totalInstructors:db.instructors.length,activeInstructors:db.instructors.filter(i=>i.active).length,pendingAssignments:db.clients.filter(c=>c.assignmentStatus==='pending').length,awaitingGoals:0,fitnessGoals:counts(db.clients.filter(x=>x.active&&x.currentGoal.confirmationStatus==='confirmed'),x=>x.currentGoal.type),provisionalRouting:counts(db.clients.filter(x=>x.active&&x.currentGoal.confirmationStatus==='provisional'),x=>x.currentGoal.type),bmiCategories:counts(db.clients.filter(x=>x.active),x=>x.latestMeasurement.category),instructorWorkload:db.instructors.map(i=>({...i,workloadPercent:Math.round(i.assignedCount/i.capacity*100)})),monthlyRegistrations:[{month:'Jul',count:3},{month:'Aug',count:4},{month:'Sep',count:5},{month:'Oct',count:4},{month:'Nov',count:7},{month:'Dec',count:db.clients.length}]}}
export async function demoRequest(path,method='GET',body={},profile){
 await new Promise(r=>setTimeout(r,130));
 const [base,query='']=path.split('?'),q=new URLSearchParams(query),parts=base.split('/').filter(Boolean);
 const my=db.clients.find(c=>c._id===profile.profileId),inst=db.instructors.find(i=>i._id===profile.profileId);
 if(base==='/auth/me'){if(method==='PATCH'){if(body.name)profile.name=body.name;if(body.phone!==undefined)profile.phone=body.phone;Object.assign(demoProfiles[profile.role],{name:profile.name,phone:profile.phone});if(my)Object.assign(my.user,{name:profile.name,phone:profile.phone});if(inst)Object.assign(inst.user,{name:profile.name,phone:profile.phone});}return {user:profile,profileId:profile.profileId};}
 if(base==='/auth/password')return {message:'Demo password change simulated. No real credentials changed.'};
 if(base==='/dashboard/admin'||base==='/reports/summary')return summary();
 if(base==='/dashboard/client')return {profile:my,progress:progress(my),recentFeedback:my.feedback,unreadNotifications:db.notifications.filter(n=>!n.readAt).length};
 if(base==='/dashboard/instructor')return {profile:inst,totalAssignments:inst.assignedCount,availableSlots:inst.capacity-inst.assignedCount,latestAssignments:db.clients.filter(c=>c.currentAssignment?.instructor?._id===inst._id).map(c=>({client:c})),unreadNotifications:db.notifications.filter(n=>!n.readAt).length};
 if(base==='/reports/clients.csv')return new Blob(['Name,Age,BMI\n'+db.clients.map(c=>[c.user.name,c.age,c.latestMeasurement.bmi.toFixed(2)].join(',')).join('\n')],{type:'text/csv'});
 if(parts[0]==='notifications'){if(method==='PATCH'){if(parts[1]==='read-all')db.notifications.forEach(n=>n.readAt=stamp());else {const n=db.notifications.find(n=>n._id===parts[1]);if(n)n.readAt=stamp()}return {updated:true}}return page(db.notifications,q)}
 if(parts[0]==='instructors'){
  if(parts.length===1){if(method==='POST'){const i={_id:id(),user:mockUser(body.name,body.email,'instructor'),specializations:body.specializations,capacity:body.capacity,assignedCount:0,available:body.available,active:true,bio:body.bio};db.instructors.push(i);return i}return page(db.instructors.filter(i=>!q.get('specialization')||i.specializations.includes(q.get('specialization'))),q)}
  const i=db.instructors.find(i=>i._id===parts[1]);if(!i)throw Error('Instructor not found');if(method==='PATCH'){if(parts[2]==='status'){if(!body.active&&i.assignedCount)throw Error('Reassign clients first');i.active=body.active}else{if(body.capacity<i.assignedCount)throw Error('Capacity below current assignments');i.user.name=body.name??i.user.name;for(const k of ['capacity','available','specializations','bio'])if(k in body)i[k]=body[k]}}return i
 }
 if(parts[0]==='clients'){
  if(parts.length===1){
   if(method==='POST'){const cid=id(),m=measurement(cid,body.weightKg,body.heightCm),c={_id:cid,user:mockUser(body.name,body.email,'client'),age:body.age??Math.floor((Date.now()-Date.parse(body.dateOfBirth))/(365.25*86400000)),gender:body.gender,active:true,createdAt:stamp(),latestMeasurement:m,history:[m],intake:normalizeIntake(body.intake),currentGoal:{_id:id(),type:body.goalConfirmation?.type||bmiRouting(m.category).routingSuggestion,confirmationStatus:body.goalConfirmation?'confirmed':'provisional'},plans:[],feedback:[],assignmentStatus:'pending'};db.clients.unshift(c);assign(c);newPlan(c);return result(c)}
   let rows=profile.role==='instructor'?db.clients.filter(c=>c.currentAssignment?.instructor?._id===profile.profileId):db.clients;
   if(q.get('search'))rows=rows.filter(c=>c.user.name.toLowerCase().includes(q.get('search').toLowerCase())||c.user.email.toLowerCase().includes(q.get('search').toLowerCase()));
   if(q.get('assignmentStatus'))rows=rows.filter(c=>c.assignmentStatus===q.get('assignmentStatus'));
   return page(rows,q);
  }
  const c=db.clients.find(c=>c._id===parts[1]);if(!c)throw Error('Client not found');
  if(profile.role==='client'&&c._id!==profile.profileId||profile.role==='instructor'&&c.currentAssignment?.instructor?._id!==profile.profileId)throw Error('Access denied');
  const section=parts[2],sub=parts[3];
  if(!section){if(method==='PATCH'){for(const k of ['age','gender'])if(k in body)c[k]=body[k];for(const k of ['name','phone'])if(k in body)c.user[k]=body[k]}return c}
  if(section==='status'){if(!body.active&&c.currentAssignment){const i=db.instructors.find(i=>i._id===c.currentAssignment.instructor._id);i.assignedCount--;c.currentAssignment=null}c.active=body.active;c.assignmentStatus=body.active?'pending':'inactive';if(body.active)assign(c);return c}
  if(section==='progress')return progress(c);
  if(section==='measurements'){if(method==='POST'){const m=measurement(c._id,body.weightKg,body.heightCm);c.history.push(m);c.latestMeasurement=m;if(c.currentGoal.confirmationStatus==='provisional'){const next=bmiRouting(m.category).routingSuggestion;if(next!==c.currentGoal.type){if(c.currentAssignment){db.instructors.find(i=>i._id===c.currentAssignment.instructor._id).assignedCount--;c.currentAssignment=null}c.currentGoal.type=next;assign(c)}}newPlan(c);return result(c)}return page([...c.history].reverse(),q)}
  if(section==='goal'){if(c.currentGoal.type!==body.type&&c.currentAssignment){db.instructors.find(i=>i._id===c.currentAssignment.instructor._id).assignedCount--;c.currentAssignment=null}c.currentGoal={_id:id(),type:body.type,confirmationStatus:'confirmed',note:body.note};assign(c);newPlan(c);return result(c)}
  if(section==='intake'){c.intake={...c.intake,...body};newPlan(c);return result(c)}
  if(section==='assignments'){if(method==='POST'){assign(c,body.instructorId);return result(c)}return page(c.currentAssignment?[c.currentAssignment]:[],q)}
  if(section==='plans'){if(sub==='current')return c.currentPlan;if(sub==='regenerate'){newPlan(c);return result(c)}if(sub==='exercise-review'){c.currentPlan.exerciseReview={note:body.note,reviewedAt:stamp()};return c.currentPlan}return page(c.plans,q)}
  if(section==='feedback'){if(method==='POST'){c.feedback.unshift({_id:id(),message:body.message,createdAt:stamp()});return c.feedback[0]}return page(c.feedback,q)}
  if(section==='goals')return page([c.currentGoal],q)
 }
 throw Error('Demo endpoint not implemented: '+path)
}
