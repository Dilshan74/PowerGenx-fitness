import {Notification,User} from '../models/index.js';
export async function notify(user,type,message,session){
  await Notification.create([{user,type,message}],{session});
}
export async function notifyAdmins(message,session){
  const admins=await User.find({role:'admin',active:true}).select('_id').session(session);
  if(admins.length)await Notification.insertMany(admins.map(a=>({user:a._id,type:'system',message})),{session});
}
