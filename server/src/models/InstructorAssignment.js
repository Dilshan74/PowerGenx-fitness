import mongoose from 'mongoose';
const {Schema}=mongoose;
const schema=new Schema({
  client:{type:Schema.Types.ObjectId,ref:'Client',required:true},
  instructor:{type:Schema.Types.ObjectId,ref:'Instructor',required:true},
  goal:{type:Schema.Types.ObjectId,ref:'FitnessGoal',required:true},
  method:{type:String,enum:['automatic','manual'],required:true},
  assignedAt:{type:Date,default:Date.now},
  endedAt:{type:Date,default:null},
  status:{type:String,enum:['active','ended'],default:'active'}
},{timestamps:true});
schema.index({client:1},{unique:true,partialFilterExpression:{status:'active'}});
schema.index({instructor:1,status:1});
export default mongoose.model('InstructorAssignment',schema);
