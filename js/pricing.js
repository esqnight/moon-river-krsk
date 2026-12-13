function calculate(date, nights, guests, options) {
  const start = Date.parse(date + 'T00:00:00Z');
  const rates = [8000,7000,7000,7000,7000,10000,10000];
  const rows = [];
  for (let i=0; i<nights; i++) {
    const day = new Date(start + i*86400000);
    const label = day.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
    rows.push([label, rates[day.getUTCDay()]]);
  }
  if (guests>2) rows.push(['Доп. гости × ' + (guests-2),1000*(guests-2)*nights]);
  rows.push(...options);
  return {
    rows,
    end:new Date(start+nights*86400000).toISOString().slice(0,10),
    total:rows.reduce((sum,row)=>sum+row[1],0)
  };
}
