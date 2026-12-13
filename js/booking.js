(() => {
  const $ = selector => document.querySelector(selector);
  const date = $('#arrival');
  const book = $('#book');
  const modal = $('#booking');
  const extras = [
    ['Растопка горячего банного чана',4000],
    ['Свежая пихта в чан',1000],
    ['Цитрусовый микс с грейпфрутами в чан',1000],
    ['Набор резиновых уточек для фото и настроения',500]
  ];
  const price = n => n.toLocaleString('ru-RU')+' ₽';
  const format = iso => iso.split('-').reverse().join('.');
  const today = () => new Date(Date.now()+7*3600000).toISOString().slice(0,10);
  date.value = date.min = today();
  const steps = [...document.querySelectorAll('.step')];
  const values = [1,2];
  let message;
  $('#extras').innerHTML = extras.map(([name,cost]) =>
    '<label class="row"><input type="checkbox">'+name+'<span>+'+price(cost)+'</span></label>'
  ).join('');
  const checks = [...document.querySelectorAll('#extras input')];
  function update(){
    date.min = today();
    book.disabled = !date.validity.valid;
    if(book.disabled){
      $('#summary').textContent='Выберите дату заезда начиная с сегодняшнего дня.';
      $('.total output').textContent='—';
      return;
    }
    const [nights,guests] = values;
    const result = calculate(date.value,nights,guests,extras.filter((_,i)=>checks[i].checked));
    const day = new Date(date.value).getUTCDay();
    document.querySelectorAll('.rates div').forEach((el,i)=>el.classList.toggle('selected', i===(day===0?2:day>=5?1:0)));
    const range = format(date.value)+' — '+format(result.end);
    const info = 'Суток — '+nights+' · Гостей — '+guests;
    const html = range+'<p class="hint">'+info+'</p><br>'+result.rows.map(([name,n])=>
      '<div class="row"><span>'+name+'</span><span>'+price(n)+'</span></div>').join('');
    $('#summary').innerHTML=html;
    $('.total output').textContent=price(result.total);
    const total = 'Итого — '+price(result.total);
    $('#details').innerHTML = html+'<strong>'+total+'</strong>';
    message = ['Здравствуйте! Хочу забронировать Moon River.',range,info,
      ...result.rows.map(([name,n])=>name+' — '+price(n)),total].join('\n');
  }
  steps.forEach((step,i)=>{
    const [minus,plus]=step.querySelectorAll('button');
    function change(delta){
      values[i]+=delta;
      step.querySelector('output').value=values[i];
      minus.disabled=values[i]===1;
      plus.disabled=i===1 && values[i]===4;
      update();
    }
    minus.onclick=()=>change(-1);
    plus.onclick=()=>change(1);
    change(0);
  });
  document.querySelectorAll('[data-day]').forEach(link=>{
    link.onclick=()=>{
      const start=new Date(today()+'T00:00:00Z');
      const day=Number(link.dataset.day);
      start.setUTCDate(start.getUTCDate()+(day-start.getUTCDay()+7)%7);
      date.min=today();
      date.value=start.toISOString().slice(0,10);
      values[0]=day===5?2:3;
      steps[0].querySelector('output').value=values[0];
      steps[0].querySelector('button').disabled=false;
      update();
    };
  });
  date.oninput=update;
  checks.forEach(input=>input.onchange=update);
  book.onclick=()=>{
    update();
    if(date.reportValidity()) modal.showModal();
  };
  modal.querySelector('.close').onclick=()=>modal.close();
  document.querySelectorAll('form').forEach(form=>{
    const phone = form.elements.tel;
    const manual = form.querySelector('.manual');
    const area = form.querySelector('textarea');
    form.oninput=()=>{phone.setCustomValidity('');manual.hidden=true};
    form.onsubmit=async event=>{
      event.preventDefault();
      const digits=phone.value.replace(/[^0-9]/g,'');
      if(!/^[+0-9 ()-]+$/.test(phone.value)||!/^([78]?\d{10})$/.test(digits)){
        phone.setCustomValidity('Проверьте номер телефона, например +7 (983) 363-31-42');
        phone.reportValidity();
        return;
      }
      const request = modal.contains(form)?message:'Здравствуйте! Прошу перезвонить по поводу отдыха в Moon River.';
      area.value = request+'\n'+form.elements.guest.value.trim()+' · '+phone.value;
      manual.hidden=false;
      try{
        await navigator.clipboard.writeText(area.value);
        form.querySelector('.hint').textContent='Текст скопирован. Вставьте его в чат с Moon River и отправьте.';
        window.open('https://vk.com','_blank','noopener,noreferrer');
      } catch {
        form.querySelector('.hint').textContent='Скопируйте текст ниже и отправьте его в чат с Moon River.';
        area.select();
      }
    };
  });
})();
