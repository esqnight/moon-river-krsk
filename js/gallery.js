(() => {
  const hero=document.querySelector('.hero');
  const viewer=document.querySelector('#viewer');
  const buttons=[...document.querySelectorAll('.mosaic button')];
  const photos=buttons.map(button=>[button.querySelector('img').src,button.textContent.trim()]);
  function carousel(root,img,slides){
    let index=0, touch;
    const counter=root.querySelector('.counter');
    function show(i){
      index=(i+slides.length)%slides.length;
      [img.src,img.alt]=slides[index];
      counter.querySelector('span').textContent=String(index+1).padStart(2,'0');
      counter.style.setProperty('--fill',100*(index+1)/slides.length+'%');
      if(root===viewer)root.querySelector('.caption').textContent=img.alt;
    }
    root.querySelector('.prev').onclick=()=>show(index-1);
    root.querySelector('.next').onclick=()=>show(index+1);
    root.onkeydown=e=>{
      if(e.key==='ArrowLeft')show(index-1);
      if(e.key==='ArrowRight')show(index+1);
    };
    root.ontouchstart=e=>touch=e.touches[0];
    root.ontouchend=e=>{
      if(!touch)return;
      const end=e.changedTouches[0],dx=touch.clientX-end.clientX;
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(touch.clientY-end.clientY)*2)show(index+Math.sign(dx));
      touch=null;
    };
    return show;
  }
  const scene=hero.querySelector('.scene');
  carousel(hero,scene,[[scene.src,scene.alt],['assets/images/dome.jpg','Геокупол у костра'],
    ['assets/images/tub.jpg','Горячий чан'],['assets/images/bed.jpg','Утро в куполе']]);
  const show=carousel(viewer,viewer.querySelector('img'),photos);
  buttons.forEach((button,i)=>button.onclick=()=>{
    show(i);
    viewer.showModal();
  });
  viewer.querySelector('.close').onclick=()=>viewer.close();

  const canvas=hero.querySelector('canvas');
  const ctx=canvas.getContext('2d');
  const motion=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const sparks=Array.from({length:18},()=>({
    x:.52+Math.random()*.46,offset:Math.random(),period:6500+Math.random()*8000,
    radius:.65+Math.random()*1.2
  }));
  let frame;
  function draw(t){
    const w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    ctx.shadowColor='#ff8734';
    ctx.shadowBlur=7;
    ctx.fillStyle='#ffc477';
    for(const spark of sparks){
      const p=(spark.offset+t/spark.period)%1;
      ctx.globalAlpha=.76*Math.sin(Math.PI*p);
      ctx.beginPath();
      ctx.arc(w*spark.x+18*Math.sin(9*p+spark.offset*7),h*(.99-.43*p),spark.radius,0,2*Math.PI);
      ctx.fill();
    }
    frame=requestAnimationFrame(draw);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!reduced.matches && hero.getBoundingClientRect().bottom>0)frame=requestAnimationFrame(draw);
  }
  function resize(){
    canvas.width=canvas.clientWidth;
    canvas.height=canvas.clientHeight;
    refresh();
  }
  resize();
  window.addEventListener('resize',resize);
  window.addEventListener('scroll',refresh,{passive:true});
  reduced.onchange=refresh;
  hero.onpointermove=e=>{
    if(motion.matches)canvas.style.transform='translateX('+((e.clientX/innerWidth-.5)*30)+'px)';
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
