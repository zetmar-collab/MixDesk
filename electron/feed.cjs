const { username, apiUrl } = require('./domain.cjs');
class FollowingFeed {
  constructor(api) { this.api=api; this.cache=null; this.inflight=null; this.epoch=0; }
  clear() { ++this.epoch; this.cache=null; this.inflight=null; }
  async page({name, offset=0, refresh=false}, token) {
    name=username(name);
    if (!Number.isInteger(offset) || offset<0 || offset>1000) throw new Error('INVALID_REQUEST');
    if (refresh) this.clear();
    if (this.cache?.name!==name || Date.now()-this.cache.at>300000) {
      if (!this.inflight) {
        const epoch=this.epoch;
        const promise=this.collect(name,token).then(result=>{if(epoch!==this.epoch) throw new Error('CANCELLED');this.cache={name,at:Date.now(),...result};return this.cache;}).finally(()=>{if(this.inflight===promise)this.inflight=null;});
        this.inflight=promise;
      }
      await this.inflight;
    }
    if (!this.cache || this.cache.name!==name) throw new Error('CANCELLED');
    return {items:this.cache.items.slice(offset,offset+30),next:offset+30<this.cache.items.length?offset+30:null,partial:this.cache.partial};
  }
  async collect(name,token) {
    const following=[];let next=null;
    for(let page=0;page<5;page++) {
      const result=await this.api.page({name,section:'following',next},token);following.push(...result.items);next=result.next;if(!next)break;
    }
    const shows=[];let cursor=0,failed=0;
    await Promise.all(Array.from({length:3},async()=>{
      while(cursor<following.length){const user=following[cursor++];try{
        const response=await this.api.request('/'+username(user.username || user.key?.split('/')[1])+'/cloudcasts/?limit=5',token);
        if(!Array.isArray(response.data))throw new Error('INVALID_DATA');
        for(const raw of response.data){const item=require('./domain.cjs').normalize(raw);const date=Date.parse(raw.created_time);shows.push({...item,publishedAt:Number.isFinite(date)?date:0});}
      }catch(e){if(['RATE_LIMIT','AUTH_EXPIRED'].includes(e.message))throw e;++failed;}}
    }));
    const unique=new Map();for(const show of shows)if(show.url)unique.set(show.url,show);
    return {items:[...unique.values()].sort((a,b)=>b.publishedAt-a.publishedAt).slice(0,1000),partial:!!next || failed>0};
  }
}
module.exports={FollowingFeed};
