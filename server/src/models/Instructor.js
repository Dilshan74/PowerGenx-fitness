import mongoose from 'mongoose';
const schema=new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,unique:true},
  specializations:{type:[String],enum:['weight_gain','weight_loss','maintain_weight'],required:true,validate:v=>v.length>0},
  capacity:{type:Number,required:true,min:1,max:500},
  assignedCount:{type:Number,default:0,min:0},
  available:{type:Boolean,default:true},
  active:{type:Boolean,default:true},
  bio:{type:String,default:'',maxlength:1000}
},{timestamps:true});
schema.index({active:1,available:1,specializations:1});
export default mongoose.model('Instructor',schema);
