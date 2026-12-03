/* DDON Revival – gemeinsame Seitenlogik (Sprache, Menue, Status-Pille, Reveal) */
(function(){
  var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:v;}catch(e){return d;}},
          set:function(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
  window.RV={ls:LS,lang:function(){return LS.get('lang','en');},hooks:[]};
  window.RV.t=function(){var T=window.translations||{};return T[RV.lang()]||T.en||{};};

  /* Sprache: alle [data-key] / [data-key-placeholder] ersetzen, dann Seiten-Hooks */
  window.setLanguage=function(lang){
    LS.set('lang',lang);
    var T=window.translations||{}, t=T[lang]||{}, en=T.en||{};
    document.querySelectorAll('[data-key]').forEach(function(el){
      var k=el.getAttribute('data-key'), v=t[k]!=null?t[k]:(el.hasAttribute('data-en')?null:en[k]);
      if(typeof v==='string'&&v) el.textContent=v;
    });
    document.querySelectorAll('[data-key-placeholder]').forEach(function(el){
      var k=el.getAttribute('data-key-placeholder'); if(t[k]) el.placeholder=t[k];
    });
    document.documentElement.lang=lang;
    RV.hooks.forEach(function(f){try{f(lang);}catch(e){console.error(e);}});
  };

  function initLang(){
    var box=document.getElementById('languageList');
    if(box&&window.languages){
      window.languages.forEach(function(l){
        var d=document.createElement('div'); d.textContent=l.flag+' '+l.name;
        d.onclick=function(){window.setLanguage(l.code);}; box.appendChild(d);
      });
    }
  }

  /* Mobiles Menue */
  function initMenu(){
    var b=document.querySelector('.menu-btn'), n=document.querySelector('nav.main');
    if(b&&n) b.onclick=function(){n.classList.toggle('open');};
  }

  /* Gold-Funken im Hintergrund */
  function initSparks(){
    var p=document.getElementById('particles'); if(!p||p.dataset.sparks) return; p.dataset.sparks='1';
    for(var i=0;i<28;i++){var s=document.createElement('div');s.className='spark';
      s.style.left=Math.random()*100+'vw';s.style.animationDuration=(7+Math.random()*7)+'s';
      s.style.animationDelay=(Math.random()*8)+'s';p.appendChild(s);}
  }

  /* Weiches Einblenden beim Scrollen */
  function initReveal(){
    var els=document.querySelectorAll('.reveal');
    if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in');});return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.08});
    els.forEach(function(e){io.observe(e);});
  }

  /* Status-Pille im Kopf: Spieler online (alle Seiten) */
  RV.channels={11:'Channel 1',20:'Channel 2',30:'Channel 3',40:'Channel 4',50:'Channel 5',60:'Channel 6',70:'Channel 7',80:'Channel 8',90:'Collab',100:'Custom Enemy',110:'Boss Rush'};
  RV.status=null;
  RV.loadStatus=function(){
    return fetch('https://api.ddon.org/api/channel-status',{credentials:'include'}).then(function(r){return r.json();}).then(function(data){
      RV.status=data; var total=0;
      Object.keys(RV.channels).forEach(function(id){var ch=data.find(function(x){return +x.server_id===+id;});total+=ch?(+ch.players||0):0;});
      RV.total=total;
      var el=document.getElementById('totalPlayersBox');
      if(el){var t=RV.t();el.innerHTML='<span class="dot"></span><b>'+total+'</b> <span class="lbl">'+(t.online||'Online')+'</span>';el.title=(t.totalPlayers||'Total Players Online')+': '+total;}
      document.dispatchEvent(new CustomEvent('rv:status',{detail:data}));
    }).catch(function(e){console.warn('status',e);});
  };

  document.addEventListener('DOMContentLoaded',function(){
    initLang(); initMenu(); initSparks(); initReveal();
    window.setLanguage(RV.lang());
    if(document.getElementById('totalPlayersBox')){RV.loadStatus();setInterval(RV.loadStatus,15000);}
    var y=document.getElementById('year'); if(y) y.textContent=new Date().getFullYear();
  });
})();
