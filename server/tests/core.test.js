import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateBMI,classifyBMI,adultAge,summarizeMeasurements} from '../src/utils/bmi.js';
import {escapeRegex,paging} from '../src/utils/pagination.js';
import {rankInstructors} from '../src/services/assignment.js';
import {createClientSchema,goalSchema} from '../src/utils/schemas.js';

test('BMI formula converts cm to m and retains unrounded precision',()=>{
  const result=calculateBMI(75,175);
  assert.equal(result.bmi.toFixed(2),'24.49');
  assert.equal(result.category,'healthy_weight');
  assert.equal(calculateBMI(80,175).assessmentStatus,'individual_assessment_required');
});
test('category boundaries use full precision',()=>{
  for(const [value,expected] of [[18.499,'underweight'],[18.5,'healthy_weight'],[24.999,'healthy_weight'],[25,'overweight'],[30,'obesity_class_1'],[35,'obesity_class_2'],[40,'obesity_class_3']])assert.equal(classifyBMI(value),expected);
});
test('invalid measurements rejected',()=>{for(const v of [0,-1,Infinity,NaN])assert.throws(()=>calculateBMI(v,175));});
test('adult age considers whether birthday passed',()=>{
  assert.equal(adultAge('2006-12-21',new Date('2026-12-20')),19);
  assert.equal(adultAge('2006-12-20',new Date('2026-12-20')),20);
});
test('progress reports signed changes without assuming improvement',()=>{
  const records=[{bmi:26.1224,weightKg:80},{bmi:24.4898,weightKg:75}];
  assert.equal(summarizeMeasurements(records).bmiChange,-1.63);
  assert.equal(summarizeMeasurements(records).weightChangeKg,-5);
  assert.equal(summarizeMeasurements([]).current,null);
});
test('assignment ranks eligible instructors by utilization, excluding full/inactive',()=>{
  const instructors=[
    {_id:'a',assignedCount:18,capacity:30,active:true,available:true},
    {_id:'b',assignedCount:12,capacity:30,active:true,available:true},
    {_id:'c',assignedCount:10,capacity:10,active:true,available:true},
    {_id:'d',assignedCount:0,capacity:30,active:false,available:true},
    {_id:'e',assignedCount:0,capacity:30,active:true,available:false}
  ];
  assert.deepEqual(rankInstructors(instructors).map(i=>i._id),['b','a']);
});
test('goal cannot be confirmed implicitly',()=>{
  assert.equal(goalSchema.safeParse({type:'weight_loss'}).success,false);
  assert.equal(goalSchema.safeParse({type:'weight_loss',confirmed:true}).success,true);
});
test('register rejects invalid age and role injection',()=>{
  const body={name:'Test Person',email:'test@example.com',password:'Example-Test-Password!',dateOfBirth:'1999-01-01',heightCm:175,weightKg:75};
  assert.equal(createClientSchema.safeParse(body).success,true);
  assert.equal(createClientSchema.safeParse({...body,dateOfBirth:'2020-01-01'}).success,false);
  assert.equal(createClientSchema.safeParse({...body,role:'admin'}).success,false);
});
test('member registration accepts BMI-based goal generation',()=>{
  const body={name:'Test Person',email:'test@example.com',password:'Example-Test-Password!',age:25,heightCm:175,weightKg:75};
  assert.equal(createClientSchema.safeParse(body).success,true);
  assert.equal(createClientSchema.safeParse({...body,goalConfirmation:{type:'invalid',confirmed:true}}).success,false);
});
test('paging and regex safety',()=>{
  assert.equal(paging({page:'0',limit:'1000'}).limit,100);
  assert.equal(new RegExp(escapeRegex('.*')).test('random'),false);
});
