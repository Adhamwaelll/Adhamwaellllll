(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

  /* mobile nav */
  var nav=$('.nav'),burger=$('.burger');
  if(burger){burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o)})}

  /* real photos: drop images/photos/<name>.jpg and it replaces the illustration */
  $$('img[data-photo]').forEach(function(img){
    var t=new Image(),n=img.getAttribute('data-photo');
    t.onload=function(){img.src='images/photos/'+n+'.jpg'};
    t.src='images/photos/'+n+'.jpg';
  });

  /* hours: highlight today, open-now indicator (Africa/Cairo time) */
  var H={0:[8,0,24,0],1:[8,0,24,0],2:[8,0,24,0],3:[8,0,24,0],4:[8,0,25,0],5:[8,0,25,0],6:[8,0,24,0]}; // 25 = 01:00 next day
  function cairoNow(){
    try{var p=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),o={};
      p.forEach(function(x){o[x.type]=x.value});
      var days={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
      return {d:days[o.weekday],m:(parseInt(o.hour,10)%24)*60+parseInt(o.minute,10)}}
    catch(e){var n=new Date();return {d:n.getDay(),m:n.getHours()*60+n.getMinutes()}}
  }
  var now=cairoNow();
  $$('table.hours tr[data-day]').forEach(function(tr){if(+tr.dataset.day===now.d)tr.classList.add('today')});
  var st=$('[data-open-status]');
  if(st){
    var prev=(now.d+6)%7,open=false,close=0;
    if(H[prev][2]>24&&now.m<(H[prev][2]-24)*60){open=true;close=(H[prev][2]-24)*60}
    else if(now.m>=H[now.d][0]*60&&now.m<H[now.d][2]*60){open=true;close=H[now.d][2]*60}
    var fmt=function(m){m=m%1440;var h=Math.floor(m/60),mm=m%60;return (h<10?'0':'')+h+':'+(mm<10?'0':'')+mm};
    st.innerHTML=open?'<span class="dot open"></span>Open now, until '+fmt(close):'<span class="dot"></span>Closed, opens at 08:00';
  }

  /* menu: vegetarian filter + active chip */
  var vt=$('#vegOnly');
  if(vt){vt.addEventListener('change',function(){
    $$('.item').forEach(function(i){i.classList.toggle('hide',vt.checked&&!i.hasAttribute('data-veg'))});
    $$('.menu-section').forEach(function(s){s.hidden=vt.checked&&!$('.item:not(.hide)',s)});
  })}
  var chips=$$('.chip[href^="#"]');
  if(chips.length&&'IntersectionObserver' in window){
    var secs=chips.map(function(c){return $(c.getAttribute('href'))}).filter(Boolean);
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){chips.forEach(function(c){c.classList.toggle('on',c.getAttribute('href')==='#'+e.target.id);if(c.classList.contains('on'))c.scrollIntoView({block:'nearest',inline:'center'})})}})},{rootMargin:'-30% 0px -60% 0px'});
    secs.forEach(function(s){io.observe(s)});
  }

  /* gallery lightbox */
  var lb=$('.lightbox');
  if(lb){
    var li=$('img',lb),lc=$('p',lb);
    $$('.gallery figure').forEach(function(f){f.tabIndex=0;var open=function(){li.src=$('img',f).src;li.alt=$('img',f).alt;lc.textContent=$('figcaption',f).textContent;lb.classList.add('open')};f.addEventListener('click',open);f.addEventListener('keydown',function(e){if(e.key==='Enter')open()})});
    var close=function(){lb.classList.remove('open')};
    lb.addEventListener('click',close);document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  }

  /* forms -> summary + WhatsApp message (no server needed) */
  var WA='201000000000';
  function wire(form,build){
    if(!form)return;
    form.addEventListener('submit',function(e){
      e.preventDefault();var ok=true;
      $$('[required]',form).forEach(function(f){var er=f.parentNode.querySelector('.err');var bad=!f.value.trim();if(f.type==='email'&&f.value&&!/^\S+@\S+\.\S+$/.test(f.value))bad=true;if(f.type==='tel'&&f.value&&f.value.replace(/\D/g,'').length<8)bad=true;
        if(er)er.textContent=bad?'Please check this field.':'';if(bad)ok=false});
      if(!ok){var first=$('.err:not(:empty)',form);if(first)first.parentNode.querySelector('input,select,textarea').focus();return}
      var r=build(form),box=$('.confirm');
      $('dl',box).innerHTML=r.rows.map(function(x){return '<dt>'+x[0]+'</dt><dd></dd>'}).join('');
      $$('dd',box).forEach(function(d,i){d.textContent=r.rows[i][1]});
      $('a.wa',box).href='https://wa.me/'+WA+'?text='+encodeURIComponent(r.text);
      box.classList.add('show');box.scrollIntoView({behavior:'smooth',block:'center'});
    });
  }
  var rf=$('#reserve-form');
  if(rf){
    var d=$('#date',rf),t=new Date(),pad=function(n){return (n<10?'0':'')+n};
    var iso=t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());d.min=iso;d.value=iso;
    wire(rf,function(f){var v=function(i){return $('#'+i,f).value.trim()};
      var rows=[['Name',v('name')],['Date',v('date')],['Time',v('time')],['Guests',v('guests')],['Seating',v('area')],['Phone',v('phone')]];
      if(v('notes'))rows.push(['Notes',v('notes')]);
      return {rows:rows,text:'Hello Casa Fiorella, I would like to book a table.\nName: '+v('name')+'\nDate: '+v('date')+'\nTime: '+v('time')+'\nGuests: '+v('guests')+'\nSeating: '+v('area')+'\nPhone: '+v('phone')+(v('notes')?'\nNotes: '+v('notes'):'')}});
  }
  var cf=$('#contact-form');
  if(cf){wire(cf,function(f){var v=function(i){return $('#'+i,f).value.trim()};
    return {rows:[['Name',v('cname')],['Email',v('cemail')],['Message',v('cmsg')]],text:'Hello Casa Fiorella, this is '+v('cname')+' ('+v('cemail')+').\n'+v('cmsg')}})}

  var y=$('[data-year]');if(y)y.textContent=new Date().getFullYear();
})();
