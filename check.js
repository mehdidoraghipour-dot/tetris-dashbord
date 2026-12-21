/* بررسی هوشمند داده‌ها - بعد از اسکریپت اصلی بارگذاری می‌شود */
(()=>{
const sec=document.createElement('section');sec.id='s-chk';
sec.innerHTML='<h2>بررسی هوشمند داده‌ها</h2><p class="note">هیچ داده‌ای خودکار تغییر نمی‌کند.</p><button type="button" id="chkbtn">بررسی داده‌ها</button> <button type="button" id="chkai">کپی برای تحلیل Claude</button><div id="chkout"></div>';
$('#s-ch').before(sec);
const link=document.createElement('a');link.href='#s-chk';link.textContent='بررسی هوشمند';$('nav').prepend(link);

function findIssues(){
 const out=[],seen=new Set(),add=(c,i,t)=>out.push({c,i,t});
 db.orders.forEach((o,i)=>{const p=profit(o),w=t=>add('orders',i,'سفارش '+(o.code||o.date)+': '+t);
  if(!(o.price>0))w('مبلغ فاکتور ثبت نشده');
  if([o.price,o.parts,o.travel,o.hours,o.paid].some(v=>v<0))w('عدد منفی دارد');
  if(o.paid>o.price)w('دریافتی بیشتر از فاکتور است');
  if(o.price>0&&p<0)w('زیان‌ده است ('+fa(p)+')');
  else if(o.price>0&&p/o.price*100<db.target)w('حاشیه‌ی سود '+fa(p/o.price*100)+'٪، کمتر از هدف');
  if(o.code){if(seen.has(o.code))w('کد تکراری است');seen.add(o.code)}});
 db.expenses.forEach((e,i)=>{
  if(!(e.amount>0))add('expenses',i,'هزینه '+e.date+': مبلغ نامعتبر');
  if(db.expenses.findIndex(x=>x.date==e.date&&x.cat==e.cat&&x.amount==e.amount)<i)add('expenses',i,'هزینه '+e.date+': احتمالاً دو بار ثبت شده')});
 db.purchases.forEach((x,i)=>{if(!(x.qty>0&&x.unit>0))add('purchases',i,'خرید '+x.date+': تعداد یا قیمت نامعتبر')});
 return out}

$('#chkbtn').onclick=()=>{
 const box=$('#chkout');
 if(!summary()){box.textContent='هنوز داده‌ای ثبت نشده است.';return}
 const all=findIssues();
 box.innerHTML='<p><b>'+(all.length?fa(all.length)+' مورد برای بررسی':'مورد مشکوکی پیدا نشد')+'</b></p>';
 all.slice(0,50).forEach(x=>{
  const p=document.createElement('p'),b=document.createElement('button'),rid=db[x.c][x.i].rid;
  p.textContent=x.t+' ';b.type='button';b.className='s';b.textContent='ویرایش';
  b.onclick=()=>{const i=db[x.c].findIndex(r=>r.rid==rid);if(i>=0)startEdit(x.c,i)};
  p.append(b);box.append(p)})};

$('#chkai').onclick=async()=>{
 const s=summary();if(!s)return say('هنوز داده‌ای ثبت نشده است');
 const issues=findIssues().slice(0,30).map(x=>x.t.replace(/^سفارش [^:]*:/,'سفارش:'));
 const text='تو تحلیلگر مالی یک شرکت خدمات فنی هستی. به فارسی کوتاه بگو: وضعیت، سه علت احتمالی افت سود، و سه اقدام اولویت‌دار. فقط از همین داده‌ها استفاده کن.\nخلاصه: '+JSON.stringify(s)+'\nموارد مشکوک: '+JSON.stringify(issues);
 try{await navigator.clipboard.writeText(text);say('کپی شد؛ در چت Claude بچسبانید')}
 catch(e){const t=document.createElement('textarea');t.rows=8;t.value=text;$('#chkout').replaceChildren(t);t.select();say('متن را دستی کپی کنید')}};
})();
