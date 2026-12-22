import mongoose from 'mongoose';
const {Schema}=mongoose;
const schema=new Schema({
  client:{type:Schema.Types.ObjectId,ref:'Client',required:true},
  type:{type:String,enum:['weight_gain','weight_loss','maintain_weight'],required:true},
  confirmationStatus:{type:String,enum:['provisional','confirmed'],default:'confirmed'},
  basis:{type:String,enum:['bmi_routing','client_confirmed'],default:'client_confirmed'},
  confirmedBy:{type:Schema.Types.ObjectId,ref:'User',default:null,required:function(){return this.confirmationStatus==='confirmed';}},
  confirmedAt:{type:Date,default:null},
  note:{type:String,default:'',maxlength:1000},
  status:{type:String,enum:['active','replaced','closed'],default:'active'},
  endedAt:{type:Date,default:null}
},{timestamps:true});
schema.index({client:1},{unique:true,partialFilterExpression:{status:'active'}});
export default mongoose.model('FitnessGoal',schema);
