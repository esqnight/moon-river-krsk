(() => {
  const gallery=document.querySelector('.gallery');
  const viewer=document.querySelector('#viewer');
  const photo=gallery.querySelector('img');
  const expand=gallery.querySelector('.expand');
  const parent=gallery.parentElement;
  const slides=[photo,...document.querySelectorAll('article img')].map(img=>[img.src,img.alt]);
  let current=0, touch;
  function move(delta){
    current=(current+delta+slides.length)%slides.length;
    [photo.src,photo.alt]=slides[current];
    gallery.querySelector('.counter span').textContent=String(current+1).padStart(2,'0');
    gallery.style.setProperty('--fill',100*(current+1)/slides.length+'%');
  }
  gallery.querySelector('.prev').onclick=()=>move(-1);
  gallery.querySelector('.next').onclick=()=>move(1);
  gallery.onkeydown=e=>{
    if(e.key==='ArrowLeft')move(-1);
    if(e.key==='ArrowRight')move(1);
  };
  gallery.ontouchstart=e=>touch=e.touches[0].clientX;
  gallery.ontouchend=e=>{
    const delta=touch-e.changedTouches[0].clientX;
    if(Math.abs(delta)>55)move(Math.sign(delta));
  };
  const icon=expand.innerHTML;
  expand.onclick=()=>{
    if(viewer.open)return viewer.close();
    viewer.append(gallery);
    expand.textContent='×';
    expand.ariaLabel='Закрыть';
    viewer.showModal();
  };
  viewer.onclose=()=>{
    parent.append(gallery);
    expand.innerHTML=icon;
    expand.ariaLabel='Увеличить фото';
    expand.focus({preventScroll:true});
  };
  const canvas=document.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const motion=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  function draw(){
    const w=canvas.width=canvas.clientWidth;
    const h=canvas.height=canvas.clientHeight;
    ctx.strokeStyle='rgba(157,175,143,.09)';
    for(let k=0;k<36;k++){
      ctx.beginPath();
      for(let x=-80;x<w+80;x+=5){
        const y=h+220-k*12+55*Math.sin(x/134+k*.06)+24*Math.cos(x/73+k*.08)+150*Math.sin(x/w*4);
        ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
  }
  draw();
  window.addEventListener('resize',draw);
  canvas.parentElement.onpointermove=e=>{
    if(motion.matches)canvas.style.transform='scale(1.06) translate('+((e.clientX/innerWidth-.5)*22)+'px,'+((e.clientY/innerHeight-.5)*18)+'px)';
  };
  document.querySelectorAll('article').forEach(card=>{
    card.onpointermove=e=>{
      if(!motion.matches)return;
      const r=card.getBoundingClientRect();
      card.style.transform='rotateX('+(2-4*(e.clientY-r.top)/r.height)+'deg) rotateY('+(4*(e.clientX-r.left)/r.width-2)+'deg)';
    };
    card.onpointerleave=()=>card.style.transform='';
  });
})();
