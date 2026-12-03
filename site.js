// ORVANE public catalogue + Netlify Forms booking
const tripsFallback = [
  {title:"Sortie découverte en montagne",date:"15 décembre",location:"À définir par Orvane Crew",price:"À confirmer",seats:20,remaining:20,description:"Une journée d’aventure et de découverte en pleine nature.",image:"assets/trip-mountain.jpg",active:true}
];
const productsFallback = [
  {name:"Sac à dos randonnée",category:"Randonnée",price:"À définir",description:"Produit publié par Orvane Crew.",image:"assets/product-backpack.jpg",active:false}
];
async function loadContent(){
  try{
    const [tripsRes, productsRes] = await Promise.all([
      fetch("/content/trips.json"), fetch("/content/products.json")
    ]);
    if(tripsRes.ok) window.orvaneTrips = (await tripsRes.json()).items || [];
    if(productsRes.ok) window.orvaneProducts = (await productsRes.json()).items || [];
  }catch(e){ console.info("Contenu local par défaut."); }
  renderTrips(); renderProducts();
}
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderTrips(){
 const host=document.getElementById("tripsGrid") || document.getElementById("sortiesGrid");
 if(!host)return;
 const trips=(window.orvaneTrips||tripsFallback).filter(t=>t.active!==false);
 host.innerHTML=trips.length?trips.map((t,i)=>`<article class="trip-card"><div class="trip-image">${t.image?`<img src="${escapeHTML(t.image)}" alt="${escapeHTML(t.title)}" loading="lazy">`:""}<span class="trip-tag">${t.remaining>0?"Réservation ouverte":"Complet"}</span></div><div class="trip-info"><p class="trip-date">${escapeHTML(t.date)}</p><h3>${escapeHTML(t.title)}</h3><p>${escapeHTML(t.description)}</p><div class="trip-meta"><span>${escapeHTML(t.location)}</span><b>${escapeHTML(t.price)}</b></div><p class="trip-seats">${Number(t.remaining||0)>0?`${Number(t.remaining)} places disponibles`:"Liste complète"}</p><button class="button primary book-trip" data-trip="${i}" ${Number(t.remaining||0)<=0?"disabled":""}>Réserver ma place</button></div></article>`).join(""):'<p class="muted">Aucune sortie programmée pour le moment. Revenez bientôt !</p>';
 host.querySelectorAll("[data-trip]").forEach(btn=>btn.addEventListener("click",()=>{
   const t=trips[Number(btn.dataset.trip)];
   const form=document.getElementById("bookingForm");
   if(form){form.querySelector('[name="sortie"]').value=`${t.title} — ${t.date}`;form.scrollIntoView({behavior:"smooth",block:"center"});}
 }));
}
function renderProducts(){
 const grid=document.getElementById("productGrid");if(!grid)return;
 const list=(window.orvaneProducts||[]).filter(p=>p.active!==false);
 grid.innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-photo"><img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy"><span class="product-category">${escapeHTML(p.category)}</span></div><div class="product-info"><h3>${escapeHTML(p.name)}</h3><p class="product-desc">${escapeHTML(p.description)}</p><div class="product-bottom"><span class="product-price">${escapeHTML(p.price)} DA</span><a class="add-button" href="https://www.instagram.com/orvane_adventure23/" target="_blank" rel="noopener" aria-label="Commander sur Instagram">↗</a></div></div></article>`).join(""):'<p class="muted">Les produits seront bientôt disponibles.</p>';
}
document.addEventListener("DOMContentLoaded",()=>{
 loadContent();
 const form=document.getElementById("bookingForm");
 if(form){
  const date=form.querySelector('[name="date"]');
  if(date) date.min=new Date().toISOString().slice(0,10);
  form.addEventListener("submit",()=>{
   const sortie=form.querySelector('[name="sortie"]');
   if(sortie && !sortie.value) sortie.value="Demande générale — sortie à préciser";
  });
 }
 const menu=document.getElementById("menuToggle");
 menu?.addEventListener("click",()=>document.getElementById("mainNav")?.classList.toggle("open"));
});
