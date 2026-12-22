import mongoose from 'mongoose';
const {Schema}=mongoose;
const schema=new Schema({
  user:{type:Schema.Types.ObjectId,ref:'User',required:true},
  type:{type:String,enum:['assignment','goal','measurement','feedback','system'],required:true},
  message:{type:String,required:true,maxlength:1000},
  readAt:{type:Date,default:null}
},{timestamps:true});
schema.index({user:1,createdAt:-1});
export default mongoose.model('Notification',schema);
