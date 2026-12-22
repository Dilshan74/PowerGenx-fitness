import mongoose from 'mongoose';
const {Schema}=mongoose;
const schema=new Schema({
  user:{type:Schema.Types.ObjectId,ref:'User',required:true,unique:true},
  dateOfBirth:{type:Date,default:null,required:function(){return this.reportedAge==null;}},
  reportedAge:{type:Number,min:20,max:120,default:null},
  ageReportedAt:{type:Date,default:null},
  gender:{type:String,enum:['male','female','other','prefer_not_to_say'],default:'prefer_not_to_say'},
  active:{type:Boolean,default:true},
  latestMeasurement:{type:Schema.Types.ObjectId,ref:'BMIRecord',default:null},
  intake:{
    dietPattern:{type:String,enum:['not_specified','omnivore','vegetarian','vegan'],default:'not_specified'},
    foodAllergyStatus:{type:String,enum:['not_answered','none_reported','reported'],default:'not_answered'},
    healthScreenStatus:{type:String,enum:['not_answered','no_reported_concerns','requires_review'],default:'not_answered'},
    activityExperience:{type:String,enum:['not_specified','beginner','regular'],default:'not_specified'}
  },
  currentPlan:{type:Schema.Types.ObjectId,ref:'FitnessPlan',default:null},
  currentGoal:{type:Schema.Types.ObjectId,ref:'FitnessGoal',default:null},
  currentAssignment:{type:Schema.Types.ObjectId,ref:'InstructorAssignment',default:null},
  assignmentStatus:{type:String,enum:['awaiting_goal','pending','assigned','inactive'],default:'awaiting_goal'}
},{timestamps:true});
export default mongoose.model('Client',schema);
