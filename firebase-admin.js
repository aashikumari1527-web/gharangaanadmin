import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getDatabase, ref, onValue, set, update, remove, push, get } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { firebaseConfig, ANGAAN_ADMIN_UID } from "./firebase-config.js";

const $ = s => document.querySelector(s);
const configReady = firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("PASTE_") && firebaseConfig.projectId && !firebaseConfig.projectId.startsWith("PASTE_") && firebaseConfig.databaseURL && !firebaseConfig.databaseURL.includes("PASTE_");
const app = configReady ? initializeApp(firebaseConfig) : null;
if (document.querySelector('#configCheck')) {
  document.querySelector('#configCheck').textContent = configReady ? 'Configuration found' : 'Not configured — add Web App config';
  document.querySelector('#connectionBadge').textContent = configReady ? 'Firebase config added' : 'Setup required';
}
const db = app ? getDatabase(app) : null;
let products = {}, orders = {}, custom = {}, settings = {};
const starterCatalog = [{"id":"sticky-notes-5pad","name":"Sticky Notes – 1 Pad (100 Sheets)","category":"Stationery","price":79,"tag":"Single pad","pack":"1 pad","image":"product-images/sticky-notes.jpg","cost":100,"packagingCost":10,"targetProfit":89,"stock":0,"active":true},{"id":"wipes","name":"Kids’ Wet Wipes – 2 Packs","category":"Cleaning & Utility","price":199,"tag":"Pack of 2","pack":"2 packs","image":"product-images/wipes.jpg","cost":21,"packagingCost":10,"targetProfit":168,"stock":0,"active":true},{"id":"golden-6pin-hook","name":"Golden 6-Pin Wall Hook – 1 Piece","category":"Home Essentials","price":149,"tag":"Single piece","pack":"1 piece","image":"product-images/kitchen-hook.jpg","cost":21,"packagingCost":10,"targetProfit":118,"stock":0,"active":true},{"id":"detergent-pods-25","name":"Laundry Detergent Pods – 12 Pieces","category":"Cleaning & Utility","price":149,"tag":"Pack of 12","pack":"12 pods","image":"product-images/detergent-pods.jpg","cost":90,"packagingCost":10,"targetProfit":299,"stock":0,"active":true},{"id":"washer-tablets","name":"Washing Machine Cleaner Tablets – 10 Pieces","category":"Cleaning & Utility","price":199,"tag":"Pack of 10","pack":"10 tablets","image":"product-images/washer-tablets.jpg","cost":4,"packagingCost":10,"targetProfit":185,"stock":0,"active":true},{"id":"self-adhesive-hooks","name":"Self-Adhesive Wall Hooks – 10 Pieces","category":"Home Essentials","price":99,"tag":"Pack of 10","pack":"10 hooks","image":"product-images/self-adhesive-hooks.jpg","cost":24.5,"packagingCost":10,"targetProfit":64.5,"stock":0,"active":true},{"id":"spatula-brush","name":"Silicone Spatula + Pastry Brush Set","category":"Kitchen Essentials","price":99,"tag":"2-piece set","pack":"1 set","image":"product-images/spatula.jpg","cost":20,"packagingCost":10,"targetProfit":69,"stock":0,"active":true}];
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function message(text, bad=false){const el=$("#connectionStatus");el.textContent=text;el.classList.toggle("bad",bad);el.hidden=false;}
function table(heads, rows){return rows.length?`<table><thead><tr>${heads.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`:'<div class="empty">No records found in the live Ghar Angaan database.</div>';}
function render(){
 const p=Object.entries(products),o=Object.entries(orders),c=Object.entries(custom);
 $("#statProducts").textContent=p.length;$("#statOrders").textContent=o.length;$("#statPending").textContent=o.filter(([,v])=>!['Completed','Cancelled'].includes(v.status)).length;$("#statCustom").textContent=c.length;
 $("#productTable").innerHTML=table(["Product / set","Category","Selling price","Product cost","Packaging","Profit","Stock","Actions"],p.map(([id,v])=>`<tr><td><b>${esc(v.name)}</b><br><small>${esc(v.pack||"")}</small></td><td>${esc(v.category)}</td><td>₹${Number(v.price||0).toFixed(0)}</td><td>₹${Number(v.cost||0).toFixed(2)}</td><td>₹${Number(v.packagingCost||0).toFixed(2)}</td><td>₹${(Number(v.price||0)-Number(v.cost||0)-Number(v.packagingCost||0)).toFixed(2)}</td><td>${Number(v.stock||0)}</td><td><button class="action" data-edit="${esc(id)}">Edit</button><button class="action" data-delete="${esc(id)}">Delete</button></td></tr>`));
 $("#orderTable").innerHTML=table(["Order ID","Customer / Phone","Delivery address","Items & quantity","Amount","Payment","Order status"],o.map(([id,v])=>{const customer=typeof v.customer==='object'?(v.customer||{}):{name:v.customer||'',phone:v.phone||'',address:v.address||'',pin:v.pin||''};const lines=Array.isArray(v.items)?v.items:Object.values(v.items||{});const itemText=lines.map(x=>`${esc(x.name||x.productName||x.productId||'Item')} × ${Number(x.quantity||x.qty||1)}<br><small>₹${Number(x.price||0).toFixed(2)} each · ₹${Number(x.lineTotal??(Number(x.price||0)*Number(x.quantity||x.qty||1))).toFixed(2)}</small>`).join('<br>')||'—';const paid=v.payment?.status==='paid'||v.payment?.verified;return `<tr><td><b>${esc(id)}</b><br><small>${v.createdAt?new Date(v.createdAt).toLocaleString():''}</small></td><td><b>${esc(customer.name)}</b><br>${esc(customer.phone)}</td><td>${esc(customer.address)}<br><small>PIN: ${esc(customer.pin)}</small></td><td>${itemText}</td><td><b>₹${Number(v.subtotal||v.total||0).toFixed(2)}</b></td><td>${paid?'Paid':esc(v.payment?.status||v.paymentPreference||'Pending')}</td><td><select data-order-status="${esc(id)}">${["Pending","Processing","Completed","Cancelled"].map(s=>`<option ${((v.fulfilmentStatus||v.status||'Pending')===s)?"selected":""}>${s}</option>`).join("")}</select></td></tr>`;}));
 $("#recentOrders").innerHTML=table(["Order ID","Customer","Total","Status"],o.slice(-5).reverse().map(([id,v])=>{const c=typeof v.customer==='object'?(v.customer||{}):{name:v.customer||''};return `<tr><td>${esc(id)}</td><td>${esc(c.name)}</td><td>₹${Number(v.subtotal||v.total||0).toFixed(2)}</td><td>${esc(v.fulfilmentStatus||v.status||'Pending')}</td></tr>`;}));
 $("#customTable").innerHTML=table(["Request ID","Customer","Phone","Details","Status"],c.map(([id,v])=>`<tr><td>${esc(id)}</td><td>${esc(v.customer)}</td><td>${esc(v.phone)}</td><td>${esc(v.details)}</td><td><select data-custom-status="${esc(id)}">${["New","Contacted","Quoted","Completed"].map(s=>`<option ${v.status===s?"selected":""}>${s}</option>`).join("")}</select></td></tr>`));
 $("#inventoryTable").innerHTML=table(["Product","Category","Available stock"],p.map(([id,v])=>`<tr><td>${esc(v.name)}</td><td>${esc(v.category)}</td><td><input class="stock-input" type="number" min="0" value="${Number(v.stock||0)}" data-stock="${esc(id)}"></td></tr>`));
 $("#waNumber").value=settings.whatsapp||"";$("#storeEmail").value=settings.email||"";
}
function openView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===name));document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));const labels={overview:"Overview",products:"Products",orders:"Orders",custom:"Custom requests",inventory:"Inventory",settings:"Store settings",connection:"Website connection"};$("#pageTitle").textContent=labels[name]||"Overview";}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>openView(b.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>openView(b.dataset.goto)));
function loginUI(){
 document.body.insertAdjacentHTML("afterbegin",`<div id="loginCover" class="login-cover"><form id="loginForm" class="login-card"><h2>GHAR ANGAAN Admin</h2><p>Enter your store access password to continue.</p><label>Password<input id="loginPassword" type="password" required autocomplete="current-password" autofocus></label><p id="loginError" class="login-error" role="alert"></p><button class="primary" type="submit">Unlock admin panel</button></form></div>`);
 const gateKey="gharangaan_admin_unlocked";
 const unlock=()=>{sessionStorage.setItem(gateKey,"yes");$("#loginCover").hidden=true;message("Admin panel unlocked. Firebase access still depends on your database security rules.",!configReady);if(configReady)subscribe();};
 if(sessionStorage.getItem(gateKey)==="yes"){$("#loginCover").hidden=true;if(configReady)subscribe();}
 $("#loginForm").addEventListener("submit",e=>{e.preventDefault();if($("#loginPassword").value==="010112"){unlock();}else{$("#loginError").textContent="Incorrect password. Please try again.";$("#loginPassword").value="";}});
}

function subscribe(){
 onValue(ref(db,"angaanCo/catalog"),async s=>{
  products=s.val()||{};
  const approvedIds=new Set(starterCatalog.map(p=>p.id));
  for(const oldId of Object.keys(products)){if(!approvedIds.has(oldId)) await remove(ref(db,"angaanCo/catalog/"+oldId));}
  products=Object.fromEntries(Object.entries(products).filter(([id])=>approvedIds.has(id)));
  for(const p of starterCatalog){
   const prior=products[p.id]||{};
   const patch={name:p.name,category:p.category,price:p.price,tag:p.tag,pack:p.pack,image:p.image,cost:p.cost,packagingCost:p.packagingCost,targetProfit:p.targetProfit,active:true,stock:prior.stock??0,createdAt:prior.createdAt||Date.now(),updatedAt:Date.now()};
   const changed=Object.entries(patch).some(([k,v])=>k!=="updatedAt" && prior[k]!==v);
   if(changed) await update(ref(db,"angaanCo/catalog/"+p.id),patch);
  }
  products={...products,...Object.fromEntries(starterCatalog.map(p=>[p.id,{...(products[p.id]||{}),...p}]))};
  render();
 },e=>message(`Catalogue sync failed: ${e.message}`,true));
 onValue(ref(db,"angaanCo/orders"),s=>{orders=s.val()||{};render();},e=>message(`Orders read failed: ${e.message}`,true));
 onValue(ref(db,"angaanCo/customRequests"),s=>{custom=s.val()||{};render();},e=>message(`Custom requests read failed: ${e.message}`,true));
 onValue(ref(db,"angaanCo/settings"),s=>{settings=s.val()||{};render();},e=>message(`Settings read failed: ${e.message}`,true));
 // Merge the approved Ghar Angaan catalogue: add new products and refresh name/pack/price
 // while preserving existing stock and creation metadata. Only /angaanCo/catalog is touched.
 get(ref(db,"angaanCo/catalog")).then(async snap=>{
   const existing=snap.val()||{};
   const approvedIds=new Set(starterCatalog.map(p=>p.id));
   for(const oldId of Object.keys(existing)){if(!approvedIds.has(oldId)) await remove(ref(db,`angaanCo/catalog/${oldId}`));}
   for(const p of starterCatalog){
     const {id,...record}=p; const prior=existing[id]||{};
     await update(ref(db,`angaanCo/catalog/${id}`),{...record,stock:prior.stock??0,createdAt:prior.createdAt||Date.now(),updatedAt:Date.now()});
   }
 }).catch(e=>message(`Could not sync approved catalogue: ${e.message}`,true));
}
loginUI();
if(!configReady){
 if(document.querySelector('#authCheck')) document.querySelector('#authCheck').textContent='Firebase configuration required';
 message("Password-only screen is active. Add the Firebase Web App config before connecting store data.",true);
 if(document.querySelector('#authCheck')) document.querySelector('#connectionBadge').textContent='Setup required';
} else {
 if(document.querySelector('#authCheck')) document.querySelector('#authCheck').textContent='Password gate only · database rules may require Firebase authentication';
 if(document.querySelector('#connectionBadge')) document.querySelector('#connectionBadge').textContent='Firebase configured';
}

$("#productTable").addEventListener("click",async e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(del){if(confirm("Delete this product from the Ghar Angaan live catalogue?"))await remove(ref(db,`angaanCo/catalog/${del.dataset.delete}`));return;}if(edit){const v=products[edit.dataset.edit];$("#productId").value=edit.dataset.edit;$("#pName").value=v.name||"";$("#pCategory").value=v.category||"Home Essentials";$("#pCost").value=v.cost??0;$("#pPackaging").value=v.packagingCost??10;$("#pProfit").value=(v.targetProfit??100);$("#pPrice").value=v.price??0;$("#pPack").value=v.pack||"";$("#pStock").value=v.stock??0;$("#pImage").value=v.image||"";$("#dialogTitle").textContent="Edit product";$("#productDialog").showModal();}});
$("#addProduct").addEventListener("click",()=>{$("#productForm").reset();$("#productId").value="";$("#pProfit").value=100;$("#pPackaging").value=10;$("#dialogTitle").textContent="Add product";$("#productDialog").showModal();});
function recalc(){const cost=Number($("#pCost").value||0),pack=Number($("#pPackaging").value||0),profit=Math.max(0,Number($("#pProfit").value||0));$("#pProfit").value=profit;$("#pPrice").value=Math.ceil(cost+pack+profit);}
["pCost","pPackaging","pProfit"].forEach(id=>$("#"+id).addEventListener("input",recalc));
$("#saveProduct").addEventListener("click",async e=>{e.preventDefault();try{recalc();const id=$("#productId").value||push(ref(db,"angaanCo/catalog")).key,prior=products[id]||{},cost=Number($("#pCost").value),packagingCost=Number($("#pPackaging").value),targetProfit=Math.max(0,Number($("#pProfit").value)),price=Math.max(70,Math.ceil(cost+packagingCost+targetProfit));await set(ref(db,`angaanCo/catalog/${id}`),{name:$("#pName").value.trim(),category:$("#pCategory").value,price,cost,packagingCost,targetProfit,pack:$("#pPack").value.trim(),stock:Number($("#pStock").value||0),image:$("#pImage").value.trim(),active:true,createdAt:prior.createdAt||Date.now(),updatedAt:Date.now()});$("#productDialog").close();message("Product saved to Ghar Angaan Firebase.");}catch(err){message(`Could not save product: ${err.message}`,true);}});
$("#orderTable").addEventListener("change",async e=>{const id=e.target.dataset.orderStatus;if(id)try{await update(ref(db,`angaanCo/orders/${id}`),{fulfilmentStatus:e.target.value,status:e.target.value,updatedAt:Date.now()});}catch(err){message(`Order update failed: ${err.message}`,true);}});
$("#customTable").addEventListener("change",async e=>{const id=e.target.dataset.customStatus;if(id)try{await update(ref(db,`angaanCo/customRequests/${id}`),{fulfilmentStatus:e.target.value,status:e.target.value,updatedAt:Date.now()});}catch(err){message(`Request update failed: ${err.message}`,true);}});
$("#inventoryTable").addEventListener("change",async e=>{const id=e.target.dataset.stock;if(id)try{await update(ref(db,`angaanCo/catalog/${id}`),{stock:Math.max(0,Number(e.target.value||0)),updatedAt:Date.now()});message("Stock updated in Firebase.");}catch(err){message(`Stock update failed: ${err.message}`,true);}});
$("#saveSettings").addEventListener("click",async()=>{try{await update(ref(db,"angaanCo/settings"),{whatsapp:$("#waNumber").value.trim(),email:$("#storeEmail").value.trim(),instagram:"https://www.instagram.com/gharangaan/",updatedAt:Date.now()});message("Store settings saved to Firebase.");}catch(err){message(`Settings save failed: ${err.message}`,true);}});
