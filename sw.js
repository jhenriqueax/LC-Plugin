chrome.runtime.onMessage.addListener((msg,sender,sendResponse)=>{
  (async ()=>{
    try{
      if(msg.action==='SET_COOKIE'){await setCookieOnActiveTab(msg.name,msg.value);sendResponse({ok:true});}
      else if(msg.action==='CLEAR_ALL_FOR_SITE'){const count=await clearAllCookiesForActiveTab();sendResponse({ok:true,count});}
      else if(msg.action==='HARD_RELOAD'){await chrome.tabs.reload(msg.tabId,{bypassCache:true});sendResponse({ok:true});}
    }catch(e){sendResponse({ok:false,error:String(e)});}
  })();
  return true;
});
async function getActiveTab(){const [tab]=await chrome.tabs.query({active:true,currentWindow:true});return tab;}
async function setCookieOnActiveTab(name,value){const tab=await getActiveTab(); if(!tab?.url) throw new Error('Active tab has no URL'); await chrome.cookies.set({url:tab.url,name,value,path:'/',sameSite:'lax'});}
async function clearAllCookiesForActiveTab(){
  const tab=await getActiveTab(); if(!tab?.url) throw new Error('Active tab has no URL');
  const url=new URL(tab.url);
  const byDomain=await chrome.cookies.getAll({domain:url.hostname});
  const byUrl=await chrome.cookies.getAll({url:url.origin});
  const seen=new Map(); const all=[...byDomain,...byUrl].filter(c=>{const k=c.name+'|'+c.domain+'|'+c.path+'|'+(c.secure?'S':'');if(seen.has(k))return false;seen.set(k,true);return true;});
  let removed=0; for(const c of all){try{await chrome.cookies.remove({url:buildCookieUrl(c),name:c.name});removed++;}catch{}}
  return removed;
}
function buildCookieUrl(c){const protocol=c.secure?'https:':'http:';const domain=c.domain?.startsWith('.')?c.domain.slice(1):c.domain;const path=c.path||'/';return `${protocol}//${domain}${path}`;}
