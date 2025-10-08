async function getActiveTab(){const [tab]=await chrome.tabs.query({active:true,currentWindow:true});return tab;}
function setStatus(msg,type=''){const el=document.getElementById('status');el.className=`status ${type}`.trim();el.textContent=msg;}
function send(action,payload={}){return new Promise(r=>{chrome.runtime.sendMessage({action,...payload},resp=>{if(chrome.runtime.lastError){r({ok:false,error:chrome.runtime.lastError.message});}else{r(resp||{ok:true});}});});}
function ensureHttpTab(tab){return tab?.url && /^https?:\/\//i.test(tab.url);}
function bounce(btn){try{btn.animate([{transform:'translateY(0)'},{transform:'translateY(1px)'},{transform:'translateY(0)'}],{duration:120});}catch{}}

document.getElementById('set-qa').addEventListener('click', async (e)=>{
  const tab=await getActiveTab(); if(!ensureHttpTab(tab)) return setStatus('Open an HTTP/HTTPS page first.','error');
  bounce(e.currentTarget);
  const resp=await send('SET_COOKIE',{name:'lc-qa',value:'1'});
  setStatus(resp.ok?'Cookie lc-qa=1 set!':resp.error||'Failed to set cookie',resp.ok?'success':'error');
});
document.getElementById('set-debug').addEventListener('click', async (e)=>{
  const tab=await getActiveTab(); if(!ensureHttpTab(tab)) return setStatus('Open an HTTP/HTTPS page first.','error');
  bounce(e.currentTarget);
  const resp=await send('SET_COOKIE',{name:'lc-debug',value:'1'});
  setStatus(resp.ok?'Cookie lc-debug=1 set!':resp.error||'Failed to set cookie',resp.ok?'success':'error');
});
document.getElementById('clear-cookies').addEventListener('click', async (e)=>{
  const tab=await getActiveTab(); if(!ensureHttpTab(tab)) return setStatus('Open an HTTP/HTTPS page first.','error');
  bounce(e.currentTarget);
  const resp=await send('CLEAR_ALL_FOR_SITE');
  setStatus(resp.ok?`Cleared ${resp.count} cookie(s) for this site.`:resp.error||'Failed to clear cookies',resp.ok?'success':'error');
});
document.getElementById('hard-reload').addEventListener('click', async (e)=>{
  const tab=await getActiveTab(); if(!tab?.id) return setStatus('No active tab.','error');
  bounce(e.currentTarget);
  const resp=await send('HARD_RELOAD',{tabId:tab.id});
  setStatus(resp.ok?'Hard reload triggered.':resp.error||'Failed to reload',resp.ok?'success':'error');
});