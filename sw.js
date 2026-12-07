var C='memy-cash-v2';
var SHELL=['./','./index.html','./manifest.webmanifest'];
self.addEventListener('install',function(e){
  e.waitUntil(
    caches.open(C).then(function(c){
      return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}));
    }).then(function(){return self.skipWaiting()})
  );
});
self.addEventListener('activate',function(e){
  e.waitUntil(
    caches.keys().then(function(k){
      return Promise.all(k.map(function(x){return x===C?null:caches.delete(x)}));
    }).then(function(){return self.clients.claim()})
  );
});
self.addEventListener('fetch',function(e){
  var req=e.request,u=req.url||'';
  if(req.method!=='GET')return;
  if(u.indexOf('version.json')>-1)return;
  var isShell=(req.mode==='navigate')||/index\.html$/.test(u)||/\/$/.test(u);
  if(isShell){
    e.respondWith(
      fetch(req).then(function(res){
        var cp=res.clone();
        caches.open(C).then(function(c){c.put('./index.html',cp)});
        return res;
      }).catch(function(){return caches.match('./index.html').then(function(r){return r||caches.match('./')})})
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(function(r){
      if(r)return r;
      return fetch(req).then(function(res){
        var cp=res.clone();
        caches.open(C).then(function(c){c.put(req,cp)});
        return res;
      }).catch(function(){return caches.match('./index.html')});
    })
  );
});
