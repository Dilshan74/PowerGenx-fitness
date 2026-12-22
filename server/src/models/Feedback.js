import mongoose from 'mongoose';
const {Schema}=mongoose;
const schema=new Schema({
  client:{type:Schema.Types.ObjectId,ref:'Client',required:true},
  instructor:{type:Schema.Types.ObjectId,ref:'Instructor',required:true},
  message:{type:String,required:true,trim:true,maxlength:2000}
},{timestamps:true});
schema.index({client:1,createdAt:-1});
export default mongoose.model('Feedback',schema);
