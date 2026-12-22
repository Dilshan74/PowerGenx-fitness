import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: {type:String,required:true,trim:true,maxlength:100},
  email: {type:String,required:true,unique:true,lowercase:true,trim:true},
  passwordHash: {type:String,required:true,select:false},
  phone: {type:String,trim:true,default:''},
  role: {type:String,enum:['admin','client','instructor'],required:true},
  active: {type:Boolean,default:true},
  tokenVersion: {type:Number,default:0,select:false}
},{timestamps:true});
export default mongoose.model('User',schema);
