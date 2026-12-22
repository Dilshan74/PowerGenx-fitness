import {normalizeIntake} from './assessment.js';

// Educational, culturally relevant meal patterns. No calorie/macro targets, deficits,
// weight-change schedules, portion prescriptions, or individualized clinical diets.
const neutralNutrients=[
  {name:'Carbohydrates',sources:['Whole grains','Starchy vegetables','Pulses']},
  {name:'Protein',sources:['Appropriate plant or animal protein sources']},
  {name:'Fats',sources:['Foods and cooking oils providing unsaturated fats']},
  {name:'Vitamins (e.g. vitamin C, folate)',sources:['A variety of vegetables and fruit; different food groups supply different vitamins']},
  {name:'Minerals',sources:['Iron: pulses and appropriate protein foods','Calcium: suitable dairy or fortified alternatives','Potassium: vegetables and fruit']},
  {name:'Fiber',sources:['Whole grains','Fruit','Vegetables','Pulses']},
  {name:'Hydration',sources:['Water, adjusted to individual needs']}
];
function mealIdeas(pattern,goalType='maintain_weight'){
  const plant=pattern==='vegan'||pattern==='vegetarian';
  const portions={
    weight_gain:{grain:'250 g',breakfast:'80 g',protein:'150 g',veg:'150 g',fruit:'150 g',snack:'120 g',dairy:'150 g',oil:'15 g'},
    weight_loss:{grain:'140 g',breakfast:'50 g',protein:'130 g',veg:'220 g',fruit:'120 g',snack:'150 g',dairy:'100 g',oil:'10 g'},
    maintain_weight:{grain:'190 g',breakfast:'65 g',protein:'140 g',veg:'180 g',fruit:'130 g',snack:'130 g',dairy:'120 g',oil:'10 g'}
  }[goalType]||{grain:'190 g',breakfast:'65 g',protein:'140 g',veg:'180 g',fruit:'130 g',snack:'130 g',dairy:'120 g',oil:'10 g'};
  const breakfastProtein=(plant?'Chickpeas or dhal':'Egg or dhal')+` (${portions.protein})`;
  const lunchProtein=(plant?'Dhal or beans':'Fish, chicken or dhal')+` (${portions.protein})`;
  const dinnerProtein=(plant?'Chickpeas or beans':'Fish or beans')+` (${portions.protein})`;
  const calcium=(pattern==='vegan'?'Fortified plant alternative':'Curd or fortified plant alternative')+` (${portions.dairy})`;
  const breakfastBase=goalType==='weight_gain'
    ?`Oats or whole-grain roti (${portions.breakfast}) with nut/seed paste (20 g)`
    :goalType==='weight_loss'
      ?`Oats or whole-grain roti (${portions.breakfast}) with high-fiber vegetables (100 g)`
      :`Whole-grain roti or oats (${portions.breakfast})`;
  const lunchGrain=goalType==='weight_loss'?`Millet, brown rice or whole-grain roti (${portions.grain})`:`Rice or other grain (${portions.grain})`;
  const snackItems=goalType==='weight_gain'
    ?[`Banana or dates with nuts/seeds (${portions.snack})`,calcium]
    :goalType==='weight_loss'
      ?[`Fresh whole fruit or cucumber/carrot sticks (${portions.snack})`,calcium]
      :[`Fruit (${portions.snack})`,calcium];
  const dinnerBase=goalType==='weight_gain'
    ?`Rice or starchy vegetables (${portions.grain}) with legumes/avocado (60 g)`
    :goalType==='weight_loss'
      ?`Millet or whole-grain roti (${portions.grain})`
      :`Rice or starchy vegetables (${portions.grain})`;
  return [
    {meal:'Breakfast',components:[breakfastBase,breakfastProtein,`Fruit (${portions.fruit})`]},
    {meal:'Lunch',components:[lunchGrain,lunchProtein,`Leafy greens and other vegetables (${portions.veg})`,`Suitable unsaturated cooking oil (${portions.oil})`]},
    {meal:'Snack option',components:snackItems},
    {meal:'Dinner',components:[dinnerBase,dinnerProtein,`Mixed vegetables (${portions.veg})`,`Suitable unsaturated cooking oil (${portions.oil})`]}
  ];
}
function weeklyMenu(pattern,goalType='maintain_weight'){
  const lunchGrainSize=goalType==='weight_gain'?'250 g':goalType==='weight_loss'?'140 g':'190 g';
  const proteinSize=goalType==='weight_gain'?'150 g':goalType==='weight_loss'?'130 g':'140 g';
  const vegSize=goalType==='weight_gain'?'150 g':goalType==='weight_loss'?'220 g':'180 g';
  const oilSize=goalType==='weight_gain'?'15 g':'10 g';
  const grainsByGoal={
    weight_gain:['Rice or other grain','Whole-grain roti and starchy vegetables','Rice and legumes','Oats or whole-grain roti','Rice or millet','Whole-grain bread or roti','Rice and sweet potato'],
    weight_loss:['Millet or brown rice','Whole-grain roti','High-fiber vegetable bowl with brown rice','Oats or whole-grain roti','Millet or quinoa','Whole-grain roti','Brown rice or other whole grain'],
    maintain_weight:['Rice or other grain','Whole-grain roti','Rice and suitable vegetables','Oats or whole-grain roti','Rice or millet','Whole-grain bread or roti','Rice or other grain']
  };
  const grains=grainsByGoal[goalType]||grainsByGoal.maintain_weight;
  const plants=['Dhal','Chickpeas','Beans','Lentils','Dhal','Chickpeas','Beans'];
  const omnivore=['Fish','Chicken','Dhal','Egg or beans','Fish','Chicken or dhal','Chickpeas'];
  return grains.map((grain,i)=>({
    day:i+1,meals:mealIdeas(pattern,goalType).map(m=>m.meal==='Lunch'?{...m,components:[`${grain} (${lunchGrainSize})`,`${pattern==='omnivore'?omnivore[i]:plants[i]} (${proteinSize})`,`Seasonal vegetables including leafy greens (${vegSize})`,`Suitable unsaturated cooking oil (${oilSize})`]}:m)
  }));
}
const generalActivities=['Comfortable walking or cycling (20–40 min)','Gentle mobility (10–15 min)','Supervised strength technique (25–40 min)','Rest and recovery (15–20 min)'];
const focusByGoal={
  weight_gain:'Strength technique and recovery consultation',
  weight_loss:'Enjoyable movement and general fitness consultation',
  maintain_weight:'Balanced movement and strength consultation'
};
function schedule(goal){
  if(goal==='weight_gain'){
    return [
      {day:1,focus:'Gym Day 1 · Upper Body Strength (50 min)',activities:['Dynamic warm-up & shoulder mobility — 8 min','Bench press or dumbbell chest press — 12 min','Lat pulldown or seated cable row — 12 min','Dumbbell shoulder press — 10 min','Bicep curls & tricep pushdowns — 8 min']},
      {day:2,focus:'Gym Day 2 · Lower Body & Core (50 min)',activities:['Treadmill warm-up walk — 5 min','Goblet squats or leg press — 15 min','Romanian deadlifts or hamstring curls — 12 min','Standing calf raises — 8 min','Plank & core stability — 10 min']},
      {day:3,focus:'Rest / Free Day · Active Recovery (25 min)',activities:['Easy outdoor walk — 15 min','Full-body gentle stretching & foam rolling — 10 min','No heavy lifting (muscle growth & hydration focus)']},
      {day:4,focus:'Gym Day 3 · Push & Chest/Shoulders (50 min)',activities:['Arm circles & light cardio warm-up — 8 min','Incline dumbbell press — 12 min','Overhead press — 12 min','Lateral raises & dips — 10 min','Cool-down stretch — 8 min']},
      {day:5,focus:'Gym Day 4 · Pull & Legs (50 min)',activities:['Rowing machine warm-up — 5 min','Barbell or dumbbell rows — 12 min','Lunges or leg extensions — 15 min','Face pulls & hammer curls — 10 min','Hanging knee raises / plank — 8 min']},
      {day:6,focus:'Rest / Free Day · Active Recovery (25 min)',activities:['Relaxed morning walk — 15 min','Hip & back mobility stretches — 10 min','Rest from gym weights']},
      {day:7,focus:'Gym Day 5 · Full Body Compound & Light Cardio (45 min)',activities:['Warm-up mobility — 7 min','Squats or leg press — 12 min','Push-ups & seated row — 16 min','Easy stationary bike — 10 min']}
    ];
  }
  if(goal==='weight_loss'){
    return [
      {day:1,focus:'Gym Day 1 · Cardio & Full Body Circuit (50 min)',activities:['Brisk treadmill walk warm-up — 8 min','Stationary cycling intervals — 15 min','Bodyweight squats & step-ups — 10 min','Dumbbell chest press & row superset — 12 min','Cool-down stretch — 5 min']},
      {day:2,focus:'Gym Day 2 · Strength & Core Burn (50 min)',activities:['Elliptical or brisk walk warm-up — 8 min','Leg press & lunges — 12 min','Lat pulldown & shoulder press — 12 min','Plank, mountain climbers & crunches — 10 min','Cool-down walk — 8 min']},
      {day:3,focus:'Rest / Free Day · Light Movement (30 min)',activities:['Brisk outdoor walk — 20 min','Full-body stretching & deep breathing — 10 min','No gym weights (recovery day)']},
      {day:4,focus:'Gym Day 3 · Fat-Burn Cardio & Upper Body (50 min)',activities:['Treadmill incline walk — 15 min','Rowing machine — 10 min','Incline push-ups & cable rows — 12 min','Kettlebell or dumbbell swings — 8 min','Stretching — 5 min']},
      {day:5,focus:'Gym Day 4 · Lower Body & Cardio Mix (50 min)',activities:['Warm-up cycling — 8 min','Goblet squats & hamstring curls — 14 min','Step-ups & calf raises — 10 min','Brisk treadmill or elliptical — 13 min','Cool-down stretch — 5 min']},
      {day:6,focus:'Rest / Free Day · Light Movement (30 min)',activities:['Easy evening walk — 20 min','Hip, hamstring & shoulder stretching — 10 min','Rest from gym weights']},
      {day:7,focus:'Gym Day 5 · Conditioning & Mobility (45 min)',activities:['Warm-up walk — 5 min','Stationary bike or rowing — 20 min','Core circuit (plank & bird-dog) — 10 min','Full-body stretching — 10 min']}
    ];
  }
  return [
    {day:1,focus:'Gym Day 1 · Upper Body & Cardio (45 min)',activities:['Warm-up walk & mobility — 7 min','Chest press & seated row — 15 min','Shoulder press & core plank — 13 min','Easy stationary bike — 10 min']},
    {day:2,focus:'Gym Day 2 · Lower Body & Mobility (45 min)',activities:['Treadmill warm-up — 5 min','Squats or leg press — 15 min','Hamstring curls & lunges — 15 min','Cool-down stretch — 10 min']},
    {day:3,focus:'Rest / Free Day · Active Recovery (25 min)',activities:['Comfortable outdoor walk — 15 min','Gentle full-body stretching — 10 min','Rest from gym weights']},
    {day:4,focus:'Gym Day 3 · Balanced Strength (45 min)',activities:['Warm-up mobility — 7 min','Lat pulldown & push-ups — 15 min','Dumbbell curls & tricep extensions — 13 min','Core & stretching — 10 min']},
    {day:5,focus:'Gym Day 4 · Cardio & Functional Fitness (45 min)',activities:['Brisk walk or elliptical — 20 min','Kettlebell deadlifts & step-ups — 15 min','Plank & mobility cool-down — 10 min']},
    {day:6,focus:'Rest / Free Day · Active Recovery (25 min)',activities:['Relaxed walk — 15 min','Back & hip mobility stretches — 10 min','Rest from gym weights']},
    {day:7,focus:'Gym Day 5 · Full Body & Flexibility (40 min)',activities:['Light cardio warm-up — 10 min','Full-body light strength circuit — 20 min','Deep stretching & cool-down — 10 min']}
  ];
}

export function generatePlanDraft({measurement,goal,intake}){
  const data=normalizeIntake(intake);
  const flagged=data.healthScreenStatus==='requires_review'||data.foodAllergyStatus==='reported';
  const pattern=data.dietPattern==='not_specified'?'omnivore':data.dietPattern;
  const mealReady=!flagged;
  const activityReady=!flagged;
  const reasons=[];
  if(data.healthScreenStatus==='requires_review')reasons.push('A qualified health professional must assess reported health concerns.');
  if(data.foodAllergyStatus==='reported')reasons.push('Food allergy or intolerance reported: individual meal advice requires qualified review.');
  if(goal.confirmationStatus==='provisional')reasons.push('BMI-based routing is provisional; confirm an appropriate goal after assessment.');
  reasons.push('Diet quantities and training intensity require individual professional assessment.');
  return {
    goalType:goal.type,goalConfirmation:goal.confirmationStatus??'confirmed',
    bmi:measurement.bmi,bmiCategory:measurement.category,
    intakeSnapshot:data,
    reviewStatus:flagged?'professional_review_required':'draft_for_review',
    reviewReasons:reasons,
    dietPlan:{status:mealReady?'meal_ideas_draft':'education_only',nutrientGroups:neutralNutrients,
      weeklyMenu:mealReady?weeklyMenu(pattern,goal.type):[],
      meals:mealReady?mealIdeas(pattern,goal.type):['Breakfast','Lunch','Snack option','Dinner'].map(meal=>({meal,components:['Review suitable food choices with a qualified nutrition professional']})),
      note:'Illustrative balanced meal structure, not a prescribed diet. No calorie, gram or portion targets. Confirm allergies, food ingredients, nutritional adequacy and individual needs with a qualified nutrition professional before use.'},
    exercisePlan:{status:activityReady?'activity_draft':'education_only',focus:focusByGoal[goal.type],activityCategories:generalActivities,
      weeklySchedule:activityReady?schedule(goal.type):[],
      note:'Draft activity ideas only. An instructor should assess ability, technique and training dose; obtain appropriate health advice for concerns. Stop activity for chest pain, faintness or significant discomfort.'}
  };
}
