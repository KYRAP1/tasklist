if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
(()=>{
  const c=window.FIREBASE_CONFIG;
  if(!window.firebase||!c||!c.apiKey)return; // not set up: the app saves on this device only
  firebase.initializeApp(c);
  const auth=firebase.auth(),fs=firebase.firestore();
  fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
  const user=new Promise(done=>auth.onAuthStateChanged(u=>{
    if(u){const b=document.getElementById('signin');if(b)b.remove();return done(u)}
    if(document.getElementById('signin'))return;
    const b=document.createElement('form');b.id='signin';
    b.style.cssText='position:fixed;z-index:40;left:1rem;right:1rem;bottom:6rem;max-width:22rem;margin:auto;padding:1rem;border:1px solid var(--line);border-radius:.8rem;background:var(--bg);display:flex;flex-direction:column;gap:.6rem';
    b.innerHTML='<strong>Sign in to sync</strong><input name="e" type="email" placeholder="Email" aria-label="Email" autocomplete="username" required style="padding:.7rem;font:inherit"><input name="p" type="password" placeholder="Password" aria-label="Password" autocomplete="current-password" required style="padding:.7rem;font:inherit"><label style="display:flex;flex-direction:row;align-items:center;gap:.5rem;color:var(--ink)"><input name="r" type="checkbox" checked> Remember me</label><button style="padding:.8rem;border:0;border-radius:.6rem;background:#2f6f5e;color:#fff;font:inherit">Sign in</button><button type="button" name="f" style="background:none;border:0;color:var(--acc);font:inherit;text-decoration:underline;padding:.3rem;cursor:pointer">Forgot password?</button><small role="alert"></small>';
    b.onsubmit=ev=>{ev.preventDefault();auth.setPersistence(b.elements.r.checked?'local':'session').then(()=>auth.signInWithEmailAndPassword(b.elements.e.value.trim(),b.elements.p.value)).catch(x=>{b.querySelector('small').textContent='Couldn\u2019t sign in. Check your email, password and connection. ('+(x&&x.code||'unknown')+')'})};
    b.elements.f.onclick=()=>{
      const m=b.querySelector('small'),mail=b.elements.e.value.trim();
      if(!mail){m.textContent='Type your email first, then tap Forgot password.';return}
      auth.sendPasswordResetEmail(mail).then(()=>{m.textContent='If that email has an account, a reset link is on its way. Check spam too.'}).catch(x=>{m.textContent='Couldn\u2019t send the link ('+(x&&x.code||'unknown')+')'});
    };
    document.body.append(b);
  }));
  // writes return at once so the app never waits for the network
  const send=p=>{p.catch(e=>alert('Sync error: '+e.message));return Promise.resolve()};
  const db={collection:path=>{const col=fs.collection(path);return{
    doc:id=>({set:v=>send(col.doc(id).set(v)),delete:()=>send(col.doc(id).delete())}),
    onSnapshot:(ok,bad)=>col.onSnapshot(ok,bad)}}};
  window.claude={use:async name=>{
    if(name==='db'){await user;return db}
    if(name==='user'){const u=await user;return{id:async()=>u.uid}}
    return null;
  }};
})();
