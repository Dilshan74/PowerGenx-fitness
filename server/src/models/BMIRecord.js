import mongoose from 'mongoose';
const {Schema}=mongoose;
const schema=new Schema({
  client:{type:Schema.Types.ObjectId,ref:'Client',required:true},
  recordedBy:{type:Schema.Types.ObjectId,ref:'User',required:true},
  measuredAt:{type:Date,required:true,default:Date.now},
  weightKg:{type:Number,required:true,min:1,max:700},
  heightCm:{type:Number,required:true,min:30,max:300},
  bmi:{type:Number,required:true},
  category:{type:String,enum:['underweight','healthy_weight','overweight','obesity_class_1','obesity_class_2','obesity_class_3'],required:true},
  bmiRange:{type:String},
  routingSuggestion:{type:String,enum:['weight_gain','weight_loss','maintain_weight']},
  assessmentStatus:{type:String,enum:['review_goal','individual_assessment_required'],required:true}
},{timestamps:true});
schema.index({client:1,measuredAt:1,_id:1});
export default mongoose.model('BMIRecord',schema);
