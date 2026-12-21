// The browser never holds a GitHub token. Only the author can submit the prefilled issue.
window.CommunityAPI = (() => {
  const repo = 'gooner2743/mycave';
  const issueRoot = 'https://github.com/' + repo + '/issues/';
  const prefix = '[MyCave] ';
  const marker = 'MyCave · v1';

  const endpoint = 'https://script.google.com/macros/s/AKfycbw_mirXIosrjTD03_DkvfuSfbPPQou0bhZkV0ChQCeJYi0zzC5Gp-NpZvjQZRa6IZJE/exec';
  const opts = () => ({credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(18000)});
  async function call(query='', body) {
    const options=opts();
    if (body) Object.assign(options,{method:'POST',body:JSON.stringify(body)});
    const response=await fetch(endpoint+query,options);
    if(!response.ok) throw Error('HTTP '+response.status);
    const result=await response.json();
    if(!result.ok) throw Error(result.error);
    return result;
  }
  async function getVisitorCount(register) {
    const key='mycave_sheets_visit_v1';
    async function count(){
      let increment=false;
      try { increment=register && !localStorage.getItem(key); } catch {}
      try {
        const {value}=increment ? await call('',{action:'visit'}) : await call('?table=Visitors');
        if(!Number.isSafeInteger(value)||value<0) throw Error();
        try {
          if(increment) localStorage.setItem(key,'1');
          localStorage.setItem(key+'_last',String(value));
        } catch {}
        return value;
      } catch {
        try { const n=localStorage.getItem(key+'_last'); return n===null?null:Number(n); } catch {return null}
      }
    }
    return navigator.locks ? navigator.locks.request(key,count) : count();
  }
  const tokenKey=id=>'mycave_delete_'+id;
  const tokens=new Map();
  function token(id){
    try {return tokens.get(id)||localStorage.getItem(tokenKey(id))}catch{return tokens.get(id)}
  }
  async function publish(table,data){
    const r=await call('',{action:'publish',table,data,consent:true});
    tokens.set(r.id,r.token);
    try {localStorage.setItem(tokenKey(r.id),r.token)} catch {}
    return r.id;
  }
  async function remove(table,id){
    await call('',{action:'delete',table,id,token:token(id)});
    tokens.delete(id);
    try {localStorage.removeItem(tokenKey(id))}catch{}
  }
  const report=(table,id,reason)=>call('',{action:'report',data:{table,id,reason}});
  const read=(table,before)=>call('?table='+table+(before?'&before='+Number(before):''));

  const plain = (v, max, min = 0) => typeof v === 'string' && v.trim().length >= min &&
    v.length <= max && !/[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u.test(v);
  const number = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
  function validAuthor(name) {
    return plain(name, 32, 2) && /[\p{L}\p{N}]/u.test(name) &&
      name.normalize('NFKC').replace(/[\s@._-]/g, '').toLowerCase() !== 'gooner';
  }
  function validTitle(title) {
    return plain(title, 80, 6) && /[\p{L}]{3}/u.test(title) && !/[<>@\x60]/.test(title);
  }
  // Accept only links the player can convert to a known embed. Exclude private
  // URLs, signed files, unrecognized hosts and arbitrary query parameters.
  function publicUrl(raw) {
    try {
      if (!plain(raw, 450, 10)) return null;
      const u = new URL(raw);
      if (u.protocol !== 'https:' || u.username || u.password || u.port || u.hash) return null;
      if (!/^(www\.)?(eporner|spankbang|pornhub|xvideos|redtube|xhamster)\.com$/.test(u.hostname)) return null;
      if (u.search && !/^\?viewkey=[a-zA-Z0-9]+$/.test(u.search)) return null;
      const media = normalizeUrlToEmbed(u.href);
      if (media?.type !== 'iframe' || media.src === u.href) return null;
      return u.href;
    } catch { return null; }
  }

  function normalize(data) {
    if (!data || !validTitle(data.title) || !validAuthor(data.author) || !plain(data.description, 220)) return null;
    if (!number(data.gridPreset,1,9) || !number(data.durationMin,0,600) ||
        !number(data.bpmValue,40,200) || !number(data.autoFocusSec,4,120) ||
        typeof data.autoFocus !== 'boolean' || typeof data.bpmActive !== 'boolean') return null;
    if (!Array.isArray(data.urls) || data.urls.length > 9 || !data.urls.every(publicUrl)) return null;
    const galleries = {};
    const captions = {};
    for (const zone of ['main','left','right']) {
      if (zone !== 'main' && data.galleries?.[zone]) {
        if (!plain(data.galleries[zone],64,1)) return null;
        galleries[zone] = data.galleries[zone];
      }
      const group = data.captions?.[zone];
      if (!group) continue;
      if (!Array.isArray(group.messages) || group.messages.length > 20 ||
          !group.messages.every(msg => plain(msg,180,1)) || !number(group.speedSec,1,120)) return null;
      captions[zone] = {messages:group.messages, speedSec:group.speedSec, overlay:group.overlay === true};
    }
    return {
      title:data.title.trim(), author:data.author.trim(), description:data.description.trim(),
      durationMin:data.durationMin, gridPreset:data.gridPreset, autoFocus:data.autoFocus,
      autoFocusSec:data.autoFocusSec, bpmActive:data.bpmActive, bpmValue:data.bpmValue,
      betaPrejac:data.betaPrejac === true,
      beatTone:['wood','soft'].includes(data.beatTone) ? data.beatTone : 'kick',
      urls:data.urls.map(publicUrl), galleries, captions
    };
  }

  function parseIssue(issue) {
    if (issue.pull_request || issue.state !== 'open' || issue.locked || !issue.title?.startsWith(prefix) ||
        !issue.body?.startsWith(marker) || issue.body.length > 12000 || !Number.isSafeInteger(issue.number)) return null;
    const match = issue.body.match(/\x60{3}json\s+([\s\S]+?)\s*\x60{3}/);
    try {
      const data = match && normalize(JSON.parse(match[1]));
      if (!data || issue.title !== prefix + data.title) return null;
      return {...data, number:issue.number, login:issue.user.login, source:issueRoot + issue.number};
    } catch { return null; }
  }

  async function archive(page = 1) {
    const url = 'https://api.github.com/repos/' + repo + '/issues?state=open&per_page=100&page=' + page;
    const r = await fetch(url, opts());
    if (!r.ok) throw Error('GitHub ' + r.status);
    const issues = await r.json();
    return {entries:issues.map(parseIssue).filter(Boolean), more:issues.length === 100};
  }

  async function list(cursor={before:null,page:1}){
    const [fresh,old]=await Promise.allSettled([
      cursor.before===false ? {entries:[]} : read('Playlists',cursor.before),
      cursor.page ? archive(cursor.page) : {entries:[]}
    ]);
    const entries=[];
    for(const row of fresh.value?.entries||[]){
      const data=normalize(row.data);
      if(data) entries.push({...data,id:row.id,number:row.id});
    }
    entries.push(...(old.value?.entries||[]));
    const before=fresh.value?.before||false, page=old.value?.more ? cursor.page+1 : 0;
    return {entries,partial:!fresh.value||!old.value,more:before||page?{before,page}:null};
  }
  return {getVisitorCount,list,read,publish,remove,report,token,normalize,validAuthor,validTitle,publicUrl};
})();
