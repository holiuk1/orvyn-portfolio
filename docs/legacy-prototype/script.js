const products = {
  nexus: {
    index:"01", title:"NEXUS", subtitle:"One workspace. Your entire operation.",
    description:"Bring teams, tasks and performance into one connected command centre. Give every department the clarity to move faster.",
    features:["Multi-location team management","Workflow and task automation","Role-based access and reporting"],
    brand:"nexus", domain:"nexus.orvyn.app", stats:["24","1,284","86%"], chart:"Operational overview", list:"Priority tasks",
    tasks:["Q4 planning review","Approve team schedule","Review monthly report"]
  },
  fleetos: {
    index:"02", title:"FLEETOS", subtitle:"Every vehicle. Every route. In sync.",
    description:"A unified logistics workspace for fleet visibility, dispatch operations and vehicle performance — built to keep deliveries moving.",
    features:["Live fleet and route visibility","Driver and vehicle operations","Delivery performance insights"],
    brand:"fleetos", domain:"fleetos.orvyn.app", stats:["38","962","94%"], chart:"Fleet activity", list:"Dispatch priorities",
    tasks:["Vehicle inspection · Unit 08","Confirm route · North region","Service due · Van 14"]
  },
  insightiq: {
    index:"03", title:"INSIGHTIQ", subtitle:"Turn business data into direction.",
    description:"Bring scattered business metrics together in one clear analytics layer. Spot patterns, track performance and make confident decisions.",
    features:["Unified business dashboards","Custom KPIs and data sources","AI-assisted trend discovery"],
    brand:"insightiq", domain:"insightiq.orvyn.app", stats:["€2.4M","18.6%","97.2%"], chart:"Business performance", list:"Insights to review",
    tasks:["Revenue trend · Q4","Margin variance · Region B","Customer retention signal"]
  }
};
const tabs = [...document.querySelectorAll(".product-tab")];
function setProduct(key){
  const p=products[key]; if(!p) return;
  tabs.forEach(t=>{const active=t.dataset.product===key;t.classList.toggle("active",active);t.setAttribute("aria-selected",String(active));});
  document.querySelector(".product-index").textContent=p.index;
  document.getElementById("product-title").textContent=p.title;
  document.getElementById("product-subtitle").textContent=p.subtitle;
  document.getElementById("product-description").textContent=p.description;
  document.getElementById("feature-list").innerHTML=p.features.map(x=>`<li>${x}</li>`).join("");
  document.getElementById("window-name").textContent=p.domain;
  document.getElementById("app-brand").textContent=p.brand;
  ["stat-one","stat-two","stat-three"].forEach((id,i)=>document.getElementById(id).textContent=p.stats[i]);
  document.getElementById("chart-title").textContent=p.chart;
  document.getElementById("list-title").textContent=p.list;
  ["task-a","task-b","task-c"].forEach((id,i)=>document.getElementById(id).textContent=p.tasks[i]);
}
tabs.forEach(t=>t.addEventListener("click",()=>setProduct(t.dataset.product)));
document.querySelectorAll(".app-nav").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".app-nav").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active");
  const label=btn.querySelector("span")?.textContent || btn.textContent.trim();
  document.querySelector(".app-greeting h4").innerHTML=`${label} <span>✦</span>`;
  document.querySelector(".app-greeting p").textContent="Preview mode · Sample workspace data";
}));
const menu=document.querySelector(".menu-toggle"), nav=document.querySelector(".desktop-nav");
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));
document.getElementById("year").textContent=new Date().getFullYear();
