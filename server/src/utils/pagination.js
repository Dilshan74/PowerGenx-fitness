export function paging(query={}) {
  const page=Math.max(1,Math.min(100000,Number.parseInt(query.page,10)||1));
  const limit=Math.max(1,Math.min(100,Number.parseInt(query.limit,10)||20));
  return {page,limit,skip:(page-1)*limit};
}
export function pageResult(items,total,{page,limit}) {
  return {items,total,page,limit,pages:Math.ceil(total/limit)};
}
export const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
