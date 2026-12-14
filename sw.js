/* Memy Cash service worker — v3
   مهم: كل طلبات الـAPI (Firebase والترخيص والتحديث) لازم تروح للنت على طول ومتتحفظش في الكاش،
   وإلا الأسعار والمنتجات وبيانات المحل هتفضل قديمة على الجهاز. */
var C='memy-cash-v3';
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
  /* ١) أي طلب بيانات (Firebase / تسجيل الدخول / ملفات json / الترخيص / التحديث) ميتلمسش */
  if(/firebase|identitytoolkit|securetoken|googleusercontent|version\.json|licenses\.json/i.test(u))return;
  if(/\.json(\?|$)/i.test(u))return;
  var same=true;try{same=(new URL(u)).origin===self.location.origin}catch(x){same=false}
  var isFont=/fonts\.(googleapis|gstatic)\.com/i.test(u);
  if(!same&&!isFont)return;
  /* ٢) صفحة البرنامج: من النت الأول، ولو مفيش نت نرجّع النسخة المخزنة */
  var isShell=(req.mode==='navigate')||/index\.html(\?|$)/.test(u)||/\/$/.test(u);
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
  /* ٣) ملفات ثابتة بس (أيقونات/خطوط/صور/ستايل) هي اللي تتخزن */
  if(!/\.(png|jpe?g|svg|webp|ico|gif|woff2?|ttf|otf|css)(\?|$)/i.test(u))return;
  e.respondWith(
    caches.match(req).then(function(r){
      if(r)return r;
      return fetch(req).then(function(res){
        if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(req,cp)})}
        return res;
      }).catch(function(){return r||Response.error()});
    })
  );
});
