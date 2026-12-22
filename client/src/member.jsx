import React,{useEffect,useState} from 'react';
import {Activity,CalendarDays,CheckCircle2,ClipboardCheck,Dumbbell,HeartPulse,Mail,Scale,Users,Utensils,Plus,RefreshCcw,Bell,ShieldCheck,User,ArrowRight} from 'lucide-react';
import {useApp,useResource,useAction,PageHead,Card,Metric,Load,Empty,Avatar,Badge,Status,Button,LinkButton,Table,Field,Select,Modal,Info,BMIBar,HistoryChart,IntakeFields,defaultIntake,goals,Capacity,titleCase,fmt,dateFmt,Pagination} from './ui';
import {ClientSelector,FeedbackForm} from './admin';
import nutrition from './assets/nutrition.jpg';
import gym from './assets/gym.jpg';
function MemberStats({profile,progress}){const m=progress?.current||profile?.latestMeasurement;return <div className="metrics-grid"><Metric label="Current BMI" value={fmt(m?.bmi)} icon={HeartPulse} detail={titleCase(m?.category)} accent/><Metric label="Initial BMI" value={fmt(progress?.initial?.bmi)} icon={Activity} detail="At registration"/><Metric label="Current weight" value={m?.weightKg!=null?m.weightKg+' kg':'—'} icon={Scale}/><Metric label="Height" value={m?.heightCm!=null?m.heightCm+' cm':'—'} icon={User}/></div>}
function InstructorCard({profile}){const i=profile?.currentAssignment?.instructor;return <Card title="Your instructor">{i?<><div className="profile-header"><Avatar name={i.user?.name} size="large"/><div><h3>{i.user?.name}</h3><p>{i.specializations?.map(titleCase).join(' · ')}</p></div></div><div className="detail-line"><span>Assignment</span><Status value={profile.assignmentStatus}/></div>{i.user?.phone&&<div className="detail-line"><span>Phone</span><strong>{i.user.phone}</strong></div>}<div className="detail-line"><span>Assigned</span><strong>{dateFmt(profile.currentAssignment.assignedAt)}</strong></div></>:<Empty title="Awaiting instructor" text="An eligible instructor will be assigned when capacity is available."/>}</Card>}
export function ClientOverview(){const r=useResource('/dashboard/client'),{session}=useApp();return <><PageHead title={'Welcome, '+session.user.name.split(' ')[0]+'.'} subtitle="Your fitness journey, measurements and coaching updates." actions={<LinkButton to="/app/client/progress" icon={Plus}>Record measurement</LinkButton>}/><Load resource={r}>{d=><><section className="member-hero" style={{backgroundImage:'linear-gradient(90deg,#222921 0%,rgba(25,35,24,.9) 40%,rgba(19,23,18,.2)),url('+gym+')'}}><div><h2>One step at a time.</h2><p>Review your current assessment and work with your instructor on an agreed goal.</p><LinkButton to="/app/client/goal" variant="primary" icon={ArrowRight}>View fitness goal</LinkButton></div><div className="hero-goal"><span>Current route / goal</span><strong>{titleCase(d.profile.currentGoal?.type)}</strong><Status value={d.profile.currentGoal?.confirmationStatus}/></div></section><MemberStats profile={d.profile} progress={d.progress}/><div className="dashboard-grid"><HistoryChart records={d.progress.history}/><Card title="BMI category"><BMIBar value={d.progress.current?.bmi} category={d.progress.current?.category}/></Card></div><div className="dashboard-grid"><InstructorCard profile={d.profile}/><Card title="Plan status"><div className="detail-line"><span>Diet & exercise review</span><Status value={d.profile.currentPlan?.reviewStatus}/></div><div className="quick-links"><LinkButton to="/app/client/diet" variant="secondary" icon={Utensils}>My diet plan</LinkButton><LinkButton to="/app/client/exercise" variant="secondary" icon={Dumbbell}>My exercise plan</LinkButton></div><Info>Drafts are for review; professional advice is needed for individual dietary and exercise targets.</Info></Card></div></>}</Load></>}
export function MeasurementForm({id,onSaved}){const [weight,setWeight]=useState(''),[height,setHeight]=useState(''),{run,busy}=useAction();return <Card title="Record a measurement"><form onSubmit={async e=>{e.preventDefault();if(await run('/clients/'+id+'/measurements','POST',{weightKg:Number(weight),heightCm:Number(height)},'Measurement and plan revision recorded')){setWeight('');setHeight('');onSaved?.()}}}><div className="form-grid"><Field label="Weight (kg)"><input required type="number" min="1" max="700" step=".1" value={weight} onChange={e=>setWeight(e.target.value)}/></Field><Field label="Height (cm)"><input required type="number" min="30" max="300" step=".1" value={height} onChange={e=>setHeight(e.target.value)}/></Field></div><Button icon={Plus} disabled={busy}>Save measurement</Button></form></Card>}
export function ProgressPanel({id,allowEntry=false,mode='progress'}){const r=useResource('/clients/'+id+'/progress'),[page,setPage]=useState(1),records=useResource('/clients/'+id+'/measurements?page='+page+'&limit=12');function reload(){r.reload();records.reload()}return <><Load resource={r}>{d=><><div className="metrics-grid"><Metric icon={HeartPulse} label="Initial BMI" value={fmt(d.initial?.bmi)}/><Metric icon={Activity} label="Current BMI" value={fmt(d.current?.bmi)} accent/><Metric icon={Scale} label="BMI change" value={d.bmiChange==null?'—':(d.bmiChange>0?'+':'')+fmt(d.bmiChange)} detail="Signed change since registration"/><Metric icon={Scale} label="Weight change" value={d.weightChangeKg==null?'—':(d.weightChangeKg>0?'+':'')+fmt(d.weightChangeKg)+' kg'}/></div>{mode==='bmi'?<Card title="Latest BMI category"><BMIBar value={d.current?.bmi} category={d.current?.category}/></Card>:<div className="dashboard-grid"><HistoryChart records={d.history}/><HistoryChart records={d.history} dataKey="weightKg" title="Weight trend" unit="kg"/></div>}</>}</Load>{allowEntry&&<MeasurementForm id={id} onSaved={reload}/>}<Card title="Measurement history"><Load resource={records}>{d=><>{d.items.length?<Table headers={['Measured on','Weight (kg)','Height (cm)','BMI','Category']}>{d.items.map(m=><tr key={m._id}><td>{dateFmt(m.measuredAt)}</td><td>{m.weightKg}</td><td>{m.heightCm}</td><td><strong>{fmt(m.bmi)}</strong></td><td><Badge tone="gray">{m.category}</Badge></td></tr>)}</Table>:<Empty/>}<Pagination page={page} pages={d.pages} total={d.total} onChange={setPage}/></>}</Load></Card></>}
export function AutoGoal({profile}){const measurement=profile.latestMeasurement;return <Card title="Fitness goal" subtitle="Automatically generated from your latest BMI measurement."><div className="detail-line"><span>Latest BMI</span><strong>{fmt(measurement?.bmi)} · {titleCase(measurement?.category)}</strong></div><div className="detail-line"><span>Goal from BMI</span><strong>{titleCase(profile.currentGoal?.type)}</strong></div><div className="detail-line"><span>Status</span><Status value={profile.currentGoal?.confirmationStatus}/></div><Info>This goal and instructor match update when a new measurement changes your BMI category.</Info></Card>}
export function GoalForm({id,profile,reload}){const [goal,setGoal]=useState(profile.currentGoal?.type||'maintain_weight'),[note,setNote]=useState(''),[confirmed,setConfirmed]=useState(false),{run,busy}=useAction();useEffect(()=>{setGoal(profile.currentGoal?.type||'maintain_weight')},[profile._id,profile.currentGoal?.type]);return <Card title="Fitness goal" subtitle="A BMI-based route is provisional until a suitable goal is agreed."><div className="goal-options">{goals.map(g=><button type="button" key={g} onClick={()=>setGoal(g)} className={'goal-option '+(goal===g?'selected':'')}><Dumbbell/><strong>{titleCase(g)}</strong>{goal===g&&<CheckCircle2 size={18}/>}</button>)}</div><form onSubmit={async e=>{e.preventDefault();if(await run('/clients/'+id+'/goal','PUT',{type:goal,confirmed:true,note},'Agreed goal confirmed')){setConfirmed(false);reload?.()}}}><Field label="Review note"><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Record the agreed goal and relevant assessment notes."/></Field><label className="checkbox-line"><input required type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I confirm that this goal has been individually discussed and agreed.</label><Button disabled={!confirmed||busy}>Confirm agreed goal</Button></form></Card>}
export function PlanPanel({id,kind='both',instructor=false}){const {session}=useApp(),[day,setDay]=useState(1),[cycleDay,setCycleDay]=useState(1),[page,setPage]=useState(1),[review,setReview]=useState(''),[dietNote,setDietNote]=useState('');const r=useResource('/clients/'+id+'/plans/current'),history=useResource('/clients/'+id+'/plans?page='+page+'&limit=8'),{run,busy}=useAction();
 const isStaff=session.user.role==='admin'||session.user.role==='instructor';
 return <><Load resource={r}>{p=>{
  const cDays=p.exercisePlan?.cycleDays||[];
  const activeCycle=cDays.find(d=>d.cycleDay===cycleDay)||cDays[0];
  const ds=p.dietPlan?.dailySummary||{};
  const needsAssessment=p.dietPlan?.status==='nutrition_assessment_required'||!p.dietPlan?.mealSchedule?.length;
  return <><Card className="plan-hero" title="Current fitness plan" actions={<div className="badge-row"><Status value={p.reviewStatus}/><Status value={p.goalConfirmation}/></div>}><div className="plan-meta"><span><CalendarDays size={16}/> Generated {dateFmt(p.createdAt)}</span><span><ClipboardCheck size={16}/> {titleCase(p.goalType)}</span></div>{p.reviewReasons?.length>0&&<Info>{p.reviewReasons.join(' ')}</Info>}{session.user.role!=='instructor'&&<Button variant="secondary" icon={RefreshCcw} disabled={busy} onClick={async()=>{if(await run('/clients/'+id+'/plans/regenerate','POST',{},'Plan draft regenerated')){r.reload();history.reload()}}}>Regenerate draft</Button>}</Card>
  {(kind==='diet'||kind==='both')&&<><div className="section-heading"><Utensils/><h2>Sri Lankan Diet Plan</h2><div className="badge-row"><Status value={p.dietPlan?.status}/><Status value={p.nutritionAssessment?.status}/></div></div>
  {needsAssessment?<Card title="Nutrition assessment required"><Empty title="Nutrition assessment required" text="An approved Sri Lankan diet template or qualified nutrition assessment is required before showing food portions and nutrient targets."/></Card>:<>
  <div className="nutrition-hero"><img src={nutrition} alt="Illustrative balanced meal"/><div><h3>{titleCase(p.dietPlan?.category||p.goalType)} · Daily Nutrition Summary</h3><p>{p.dietPlan?.note}</p></div></div>
  <div className="metrics-grid">
   <Metric icon={Utensils} label="Total food / liquid" value={(ds.totalFoodGrams||0)+' g / '+(ds.totalLiquidMl||0)+' ml'} accent/>
   <Metric icon={Activity} label="Daily energy" value={(ds.totalCalories||0)+' kcal'}/>
   <Metric icon={HeartPulse} label="Protein / Carbs" value={(ds.totalProteinG||0)+' g / '+(ds.totalCarbsG||0)+' g'}/>
   <Metric icon={ClipboardCheck} label="Fat / Fibre" value={(ds.totalFatG||0)+' g / '+(ds.totalFibreG||0)+' g'}/>
  </div>
  <Card title="Daily 7-slot meal schedule" subtitle="Verified Sri Lankan food composition and template portions.">
   {(p.dietPlan?.mealSchedule||[]).map(slot=><div key={slot.slot} style={{marginBottom:'16px'}}>
    <div className="detail-line"><strong>{slot.slot}</strong><Badge tone="lime">{slot.suggestedTime}</Badge></div>
    <Table headers={['Food item','Portion','State','Calories','Protein','Carbs','Fat','Fibre','Vitamins & minerals','Alternatives']}>
     {(slot.items||[]).map((item,idx)=><tr key={idx}>
      <td><strong>{item.foodName}</strong></td>
      <td>{item.portionAmount} {item.unit}</td>
      <td>{titleCase(item.measurementState)}</td>
      <td>{item.calories} kcal</td>
      <td>{item.proteinG} g</td>
      <td>{item.carbsG} g</td>
      <td>{item.fatG} g</td>
      <td>{item.fibreG} g</td>
      <td><small>{item.vitaminsAndMinerals}</small></td>
      <td><small>{(item.alternatives||[]).join(', ')||'—'}</small></td>
     </tr>)}
    </Table>
   </div>)}
  </Card>
  <Card title="Weekly meal schedule">{p.dietPlan?.weeklyMenu?.length>0&&<div className="day-tabs">{p.dietPlan.weeklyMenu.map(d=><button key={d.day} className={day===d.day?'active':''} onClick={()=>setDay(d.day)}>Day {d.day}</button>)}</div>}<div className="meal-grid">{(p.dietPlan?.weeklyMenu?.find(d=>d.day===day)?.meals||p.dietPlan?.meals||[]).map(m=><article key={m.meal}><span className="meal-icon"><Utensils size={18}/></span><h3>{m.meal}</h3><ul className="simple-list">{m.components.map(c=><li key={c}>{c}</li>)}</ul></article>)}</div></Card>
  </>}
  <Card title="Dietitian review & approval">
   <div className="detail-line"><span>Review status</span><Status value={p.dietPlan?.dietitianReview?.approved?'approved':p.nutritionAssessment?.status}/></div>
   <div className="detail-line"><span>Reviewed at</span><strong>{dateFmt(p.dietPlan?.dietitianReview?.reviewedAt||p.nutritionAssessment?.reviewedAt)}</strong></div>
   <p className="muted">{p.dietPlan?.dietitianReview?.note||p.nutritionAssessment?.note||'Awaiting qualified dietitian review.'}</p>
   {session.user.role==='admin'&&<form onSubmit={async e=>{e.preventDefault();if(await run('/clients/'+id+'/plans/diet-review','PATCH',{approved:true,note:dietNote},'Dietitian approval recorded')){setDietNote('');r.reload()}}}><Field label="Dietitian review note"><textarea required value={dietNote} onChange={e=>setDietNote(e.target.value)} placeholder="Record qualified dietitian review of portions and nutrients."/></Field><Button disabled={busy}>Approve diet plan</Button></form>}
  </Card></>}
  {(kind==='exercise'||kind==='both')&&<><div className="section-heading"><Dumbbell/><h2>Exercise Plan (2 Gym Days · 1 Rest Day Cycle)</h2><Status value={p.exercisePlan?.status}/></div>
  <Card title={p.exercisePlan?.focus||'Workout schedule'} subtitle={p.exercisePlan?.note}>
   {cDays.length>0?<>
    <div className="day-tabs">{cDays.map(d=><button key={d.cycleDay} className={(activeCycle?.cycleDay===d.cycleDay)?'active':''} onClick={()=>setCycleDay(d.cycleDay)}>Day {d.cycleDay}: {d.dayType==='rest_recovery'?'Rest':'Gym'}</button>)}</div>
    {activeCycle&&<>
     <div className="detail-line"><h3>{activeCycle.title}</h3><Badge tone={activeCycle.dayType==='rest_recovery'?'amber':'lime'}>{activeCycle.dayType==='rest_recovery'?'Rest & Recovery Day':'Gym Workout Day'}</Badge></div>
     <div className="metrics-grid">
      <Metric icon={Dumbbell} label="Total duration" value={activeCycle.totalDurationMin+' min'} accent/>
      <Metric icon={Activity} label="Warm-up / Cool-down" value={activeCycle.warmupMin+' / '+activeCycle.cooldownMin+' min'}/>
      <Metric icon={HeartPulse} label="Strength / Cardio" value={activeCycle.strengthMin+' / '+activeCycle.cardioMin+' min'}/>
      <Metric icon={CalendarDays} label="Rest periods" value={activeCycle.restPeriodsMin+' min'}/>
     </div>
     <Table headers={['Done','Exercise','Category / Muscle','Sets × Reps','Duration','Rest','Equipment & Instructions']}>
      {(activeCycle.exercises||[]).map(ex=><tr key={ex._id||ex.name}>
       <td><input type="checkbox" aria-label={'Mark '+ex.name+' completed'} checked={Boolean(ex.completed)} disabled={busy||!ex._id} onChange={async()=>{if(ex._id&&await run('/clients/'+id+'/plans/exercises/'+ex._id+'/complete','PATCH',{completed:!ex.completed},ex.completed?'Marked incomplete':'Exercise completed'))r.reload()}}/></td>
       <td><strong>{ex.name}</strong>{ex.imageUrl&&<img src={ex.imageUrl} alt={ex.name} style={{width:48,height:36,objectFit:'cover',borderRadius:6,display:'block',marginTop:4}}/>}</td>
       <td>{titleCase(ex.category)}<small className="block muted">{ex.targetMuscle}</small></td>
       <td>{ex.sets>0?`${ex.sets} × ${ex.reps}`:ex.reps}</td>
       <td>{ex.durationMin} min</td>
       <td>{ex.restSeconds} sec</td>
       <td><strong>{ex.equipment}</strong><small className="block muted">{ex.instructions}</small>{ex.alternatives?.length>0&&<small className="block">Alt: {ex.alternatives.join(', ')}</small>}</td>
      </tr>)}
     </Table>
     {isStaff&&<div className="modal-actions"><Button type="button" variant="secondary" disabled={busy} onClick={async()=>{if(await run('/clients/'+id+'/plans/exercise-calendar','PATCH',{addRestDayAfterCycleDay:activeCycle.cycleDay},'Extra rest day added'))r.reload()}}>Add extra rest day after Day {activeCycle.cycleDay}</Button></div>}
    </>}
   </>:p.exercisePlan?.weeklySchedule?.length?<div className="week-grid">{p.exercisePlan.weeklySchedule.map(d=><article key={d.day}><div className="day-number">DAY {d.day}</div><Dumbbell size={21}/><h3>{d.focus}</h3><ul className="simple-list">{d.activities.map(t=><li key={t}>{t}</li>)}</ul></article>)}</div>:<Empty title="Exercise schedule awaits screening" text="Consult an appropriate professional before generating individual activity suggestions."/>}
  </Card>
  {p.exercisePlan?.weeklySchedule?.length>0&&<Card title="Weekly workout calendar (continuing 2-on / 1-off cycle)"><div className="week-grid">{p.exercisePlan.weeklySchedule.map(d=><article key={d.day}><div className="day-number">DAY {d.day}</div><Dumbbell size={21}/><h3>{d.focus}</h3><ul className="simple-list">{d.activities.map(t=><li key={t}>{t}</li>)}</ul></article>)}</div></Card>}
  <Card title="Instructor recommendations & exercise review"><div className="detail-line"><span>Review recorded</span><strong>{dateFmt(p.exerciseReview?.reviewedAt)}</strong></div><p className="muted">{p.exerciseReview?.note||'No instructor review recorded for this plan revision.'}</p>{instructor&&['activity_draft','approved'].includes(p.exercisePlan?.status)&&<form onSubmit={async e=>{e.preventDefault();if(await run('/clients/'+id+'/plans/exercise-review','PATCH',{note:review},'Exercise review note saved')){setReview('');r.reload()}}}><Field label="Instructor feedback"><textarea required value={review} onChange={e=>setReview(e.target.value)}/></Field><Button disabled={busy}>Record review</Button></form>}</Card></>}
  </>;
 }}</Load><Card title="Plan revision history"><Load resource={history}>{d=><>{d.items?.length?<Table headers={['Date','Category','Confirmation','Plan status','Review status']}>{d.items.map(p=><tr key={p._id}><td>{dateFmt(p.createdAt)}</td><td>{titleCase(p.goalType)}</td><td><Status value={p.goalConfirmation}/></td><td><Status value={p.status}/></td><td><Status value={p.reviewStatus}/></td></tr>)}</Table>:<Empty/>}<Pagination page={page} pages={d.pages} total={d.total} onChange={setPage}/></>}</Load></Card></>}
export function ClientPage({ page }) {
  const { session } = useApp(),
    id = session.user.profileId,
    r = useResource("/clients/" + id),
    names = {
      profile: "My profile",
      bmi: "My BMI",
      goal: "My fitness goal",
      diet: "My diet plan",
      exercise: "My exercise plan",
      instructor: "My instructor",
      progress: "My progress",
    };
  return (
    <>
      <PageHead
        title={names[page] || "My fitness"}
        subtitle="Review your personal fitness information."
      />
      {page === "diet" || page === "exercise" ? (
        <PlanPanel id={id} kind={page} />
      ) : page === "progress" || page === "bmi" ? (
        <ProgressPanel id={id} mode={page} allowEntry />
      ) : (
        <Load resource={r}>
          {(c) =>
            page === "goal" ? (
              <AutoGoal profile={c} />
            ) : page === "instructor" ? (
              <InstructorCard profile={c} />
            ) : (
              <Card title="Personal details">
                <div className="profile-header">
                  <Avatar name={c.user?.name} size="large" />
                  <div>
                    <h2>{c.user?.name}</h2>
                    <p>{c.user?.email}</p>
                  </div>
                  <Status value={c.active ? "active" : "inactive"} />
                </div>
                {[
                  ["Age", c.age ?? c.reportedAge],
                  ["Gender", titleCase(c.gender)],
                  ["Phone", c.user?.phone || "—"],
                  ["Latest weight", c.latestMeasurement?.weightKg + " kg"],
                  ["Height", c.latestMeasurement?.heightCm + " cm"],
                ].map(([k, v]) => (
                  <div className="detail-line" key={k}>
                    <span>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
                <LinkButton to="/app/client/settings" variant="secondary">
                  Edit account information
                </LinkButton>
              </Card>
            )
          }
        </Load>
      )}
    </>
  );
}
export function InstructorOverview(){const r=useResource('/dashboard/instructor'),{session}=useApp();return <><PageHead title={'Welcome, '+session.user.name.split(' ')[0]+'.'} subtitle="Your coaching roster and assessment workload." actions={<LinkButton to="/app/instructor/clients" icon={Users}>My clients</LinkButton>}/><Load resource={r}>{d=><><div className="metrics-grid"><Metric icon={Users} label="Assigned clients" value={d.totalAssignments} accent/><Metric icon={ClipboardCheck} label="Maximum capacity" value={d.profile.capacity}/><Metric icon={Activity} label="Available slots" value={d.availableSlots}/><Metric icon={Bell} label="Unread updates" value={d.unreadNotifications}/></div><div className="dashboard-grid"><Card title="Instructor profile"><div className="profile-header"><Avatar name={d.profile.user?.name} size="large"/><div><h2>{d.profile.user?.name}</h2><p>{d.profile.bio}</p></div></div><div className="badge-row">{d.profile.specializations?.map(s=><Badge key={s}>{s}</Badge>)}</div><Capacity assigned={d.totalAssignments} capacity={d.profile.capacity}/></Card><Card title="Recent assigned clients">{d.latestAssignments?.length?d.latestAssignments.map(a=><div className="workload-row" key={a.client?._id}><Avatar name={a.client?.user?.name}/><div className="workload-person"><strong>{a.client?.user?.name}</strong><small>{titleCase(a.client?.currentGoal?.type)}</small></div><LinkButton to={'/app/instructor/client-detail?id='+a.client?._id} variant="secondary">View</LinkButton></div>):<Empty/>}</Card></div></>}</Load></>}
export function InstructorPage({page}){const [id,setId]=useState('');const names={measurements:'Client measurements',exercise:'Exercise plans',progress:'Progress monitoring',feedback:'Client feedback'};return <><PageHead title={names[page]||'Coaching'} subtitle="Choose a member from your assigned client roster."/><Card className="selector-card"><ClientSelector id={id} setId={setId}/></Card>{id?page==='exercise'?<PlanPanel id={id} kind="exercise" instructor/>:page==='feedback'?<FeedbackForm id={id}/>:<ProgressPanel id={id} allowEntry={page==='measurements'}/>:<Card><Empty title="Choose an assigned client"/></Card>}</>}
export function Notifications(){const [page,setPage]=useState(1),r=useResource('/notifications?page='+page+'&limit=15'),{run,busy}=useAction();return <><PageHead title="Notifications" subtitle="Your latest assignments, goal changes and measurement updates." actions={<Button variant="secondary" disabled={busy} icon={CheckCircle2} onClick={async()=>{if(await run('/notifications/read-all','PATCH',undefined,'Notifications marked as read'))r.reload()}}>Mark all read</Button>}/><Card><Load resource={r}>{d=><>{d.items.length?d.items.map(n=><div key={n._id} className={'notification '+(!n.readAt?'unread':'')}><span className="metric-icon"><Bell size={18}/></span><div><strong>{titleCase(n.type)}</strong><p>{n.message}</p><small>{dateFmt(n.createdAt)}</small></div>{!n.readAt&&<Button variant="secondary" disabled={busy} onClick={async()=>{if(await run('/notifications/'+n._id+'/read','PATCH',undefined,'Notification read'))r.reload()}}>Mark read</Button>}</div>):<Empty title="You're all caught up"/>}<Pagination page={page} pages={d.pages} total={d.total} onChange={setPage}/></>}</Load></Card></>}
export function AccountSettings({profileOnly=false}){const r=useResource('/auth/me'),{session,logout,setSession}=useApp(),{run,busy}=useAction();const [name,setName]=useState(session.user.name),[phone,setPhone]=useState(''),[currentPassword,setCurrent]=useState(''),[newPassword,setNew]=useState('');useEffect(()=>{if(r.data){setName(r.data.user?.name||session.user.name);setPhone(r.data.user?.phone||'')}},[r.data]);return <><PageHead title={profileOnly?'My profile':'Account settings'} subtitle="Manage your contact information and account security."/><Load resource={r}>{d=><Card title="Account profile"><div className="profile-header"><Avatar name={name} size="large"/><div><h3>{d.user?.name}</h3><p>{d.user?.email}</p></div><Badge tone="lime">{session.user.role}</Badge></div><form onSubmit={async e=>{e.preventDefault();const updated=await run('/auth/me','PATCH',{name,phone},'Profile updated');if(updated){setSession({...session,user:{...session.user,name,phone}});r.reload()}}}><div className="form-grid"><Field label="Full name"><input required minLength="2" value={name} onChange={e=>setName(e.target.value)}/></Field><Field label="Phone"><input value={phone} onChange={e=>setPhone(e.target.value)}/></Field><Field label="Email"><input disabled value={d.user?.email||''}/></Field></div><Button disabled={busy}>Save profile</Button></form></Card>}</Load>{!profileOnly&&<Card title="Change password"><form onSubmit={async e=>{e.preventDefault();if(await run('/auth/password','PATCH',{currentPassword,newPassword},'Password updated. Sign in again.'))logout()}}><div className="form-grid"><Field label="Current password"><input type="password" required value={currentPassword} onChange={e=>setCurrent(e.target.value)}/></Field><Field label="New password (12 characters minimum)"><input type="password" minLength="12" required value={newPassword} onChange={e=>setNew(e.target.value)}/></Field></div><Button disabled={busy}>Change password</Button></form></Card>}</>}
