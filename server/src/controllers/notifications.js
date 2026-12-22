import {Notification} from '../models/index.js';
import {paging,pageResult} from '../utils/pagination.js';
import {assert} from '../utils/errors.js';
export async function list(req,res){
  const page=paging(req.query),filter={user:req.user._id};
  if(req.query.unread==='true')filter.readAt=null;
  const [items,total]=await Promise.all([Notification.find(filter).sort({createdAt:-1}).skip(page.skip).limit(page.limit),Notification.countDocuments(filter)]);
  res.json(pageResult(items,total,page));
}
export async function read(req,res){
  const notification=await Notification.findOneAndUpdate({_id:req.params.id,user:req.user._id},{$set:{readAt:new Date()}},{new:true});
  assert(notification,404,'Notification not found');
  res.json(notification);
}
export async function readAll(req,res){
  const result=await Notification.updateMany({user:req.user._id,readAt:null},{$set:{readAt:new Date()}});
  res.json({updated:result.modifiedCount});
}
