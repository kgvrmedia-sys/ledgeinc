// Restaurant tab UI for index.html.
import { createRestaurant, DISTRICTS, SUPPLIERS, INGREDIENTS, RECIPES } from './restaurant-engine.js';

let restaurant=null;

function row(a,b){return `<div class="row"><span>${a}</span><span>${b}</span></div>`;}

export function restaurantHTML(){
  if(!restaurant) restaurant=createRestaurant();
  const s=restaurant.state;
  const districts=Object.keys(DISTRICTS);
  const suppliers=Object.keys(SUPPLIERS);
  return `
  <div class="rw-wrap">
    <h2>Restaurant</h2>
    <div class="lsum">
      <div class="lstat"><b>£${(s.cash/100).toFixed(0)}</b><small>cash</small></div>
      <div class="lstat"><b>${s.reputation.toFixed(1)}</b><small>reputation</small></div>
      <div class="lstat"><b>Day ${s.day}</b><small>day</small></div>
    </div>
    <div class="rw-row">
      <label>District
        <select id="rw-district">
          ${districts.map(d=>`<option value="${d}" ${d===s.district?'selected':''}>${d}</option>`).join('')}
        </select>
      </label>
      <label>Chefs
        <select id="rw-chefs">
          ${[1,2].map(n=>`<option value="${n}" ${n===s.chefs?'selected':''}>${n}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="rw-buttons">
      <button class="lbtn" id="rw-open" ${s.opened?'disabled':''}>Open</button>
      <button class="lbtn" id="rw-step">+1 day</button>
      <button class="lbtn" id="rw-step7">+7 days</button>
      <button class="lbtn" id="rw-step30">+30 days</button>
    </div>
    <h3>Orders</h3>
    <div class="rw-order-row">
      ${suppliers.map(sup=>`<button class="lbtn" data-order="${sup}">Order from ${sup}</button>`).join('')}
    </div>
    <h3>Menu</h3>
    <div class="rw-menu">
      ${RECIPES.slice(0,5).map(r=>`<label><input type="checkbox" checked data-dish="${r.id}"> ${r.name} (£${r.estCogsGBP.toFixed(2)} COGS)</label>`).join('')}
    </div>
    <h3>Today</h3>
    <div class="card" style="padding:12px 16px">
      ${row('Customers',s.today.customers)}
      ${row('Sales','£'+(s.today.sales/100).toFixed(2))}
      ${row('COGS','£'+(s.today.food/100).toFixed(2))}
      ${row('VAT','£'+(s.today.vat/100).toFixed(2))}
      ${row('Turned away',s.today.turned)}
      ${row('Sold out',s.today.soldOut?'yes':'no')}
    </div>
    <h3>Stock</h3>
    <div class="card" style="padding:12px 16px">
      ${INGREDIENTS.filter(i=>(s.stock[i.id]||0)>0).slice(0,20).map(i=>row(i.name,(s.stock[i.id]||0)+' '+i.unit)).join('')}
    </div>
  </div>`;
}

export function bindRestaurant(){
  if(!restaurant) restaurant=createRestaurant();
  const s=restaurant.state;
  const q=id=>document.getElementById(id);
  const district=q('rw-district'); if(district) district.onchange=()=>{s.district=district.value;};
  const chefs=q('rw-chefs'); if(chefs) chefs.onchange=()=>{s.chefs=+chefs.value;};
  const open=q('rw-open'); if(open) open.onclick=()=>{restaurant.act('open');rerender();};
  const step1=q('rw-step'); if(step1) step1.onclick=()=>{restaurant.step();rerender();};
  const step7=q('rw-step7'); if(step7) step7.onclick=()=>{for(let i=0;i<7;i++) restaurant.step();rerender();};
  const step30=q('rw-step30'); if(step30) step30.onclick=()=>{for(let i=0;i<30;i++) restaurant.step();rerender();};
  document.querySelectorAll('[data-order]').forEach(btn=>{
    btn.onclick=()=>{
      const supplier=btn.dataset.order;
      const items=[];
      for(const ing of INGREDIENTS){
        if(items.length>=3) break;
        if((s.stock[ing.id]||0)<500) items.push([ing.id,1000]);
      }
      if(items.length) restaurant.act('order',{supplier,items});
      rerender();
    };
  });
}

function rerender(){
  const view=document.getElementById('view');
  if(view&&location.hash==='#Restaurant'){
    const screen=view.querySelector('.screen')||view;
    screen.innerHTML=restaurantHTML();
    bindRestaurant();
  }
}
