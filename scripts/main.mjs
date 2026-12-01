const ID = "sealed-stars";
const ROOT = `modules/${ID}`;
const WIDTH = 1920, HEIGHT = 1080;
const LEVEL = "SealedStarsLvl01";
const SCENE_NAME = "Sealed Stars | Rebel Operations Desk";
const SLOTS = [
  {key:"crew1", label:"Operative 01", x:84,y:284,w:424,h:122, type:"Actor"},
  {key:"crew2", label:"Operative 02", x:84,y:424,w:424,h:122, type:"Actor"},
  {key:"crew3", label:"Operative 03", x:84,y:564,w:424,h:122, type:"Actor"},
  {key:"crew4", label:"Operative 04", x:84,y:704,w:424,h:122, type:"Actor"},
  {key:"ship", label:"Starship / status and deck plans", x:586,y:282,w:692,h:556, type:"Any"},
  {key:"map", label:"Galactic chart", x:1355,y:261,w:482,h:275, type:"Any"},
  {key:"cargo", label:"Group inventory / credits", x:1352,y:616,w:218,h:224, type:"Any"},
  {key:"duty", label:"Duty roster", x:1624,y:615,w:216,h:108, type:"JournalEntry"},
  {key:"destiny", label:"Destiny log", x:1624,y:735,w:216,h:102, type:"JournalEntry"},
  {key:"mission", label:"Mission brief", x:78,y:908,w:399,h:98, type:"JournalEntry"},
  {key:"log", label:"Session log", x:533,y:908,w:399,h:98, type:"JournalEntry"},
  {key:"contacts", label:"Contacts", x:988,y:908,w:399,h:98, type:"JournalEntry"},
  {key:"setup", label:"GM setup", x:1443,y:908,w:399,h:98, type:"GM"}
];
const JOURNALS = {
  ship:["Starship dossier", "<h2>Flight operations</h2><p>Record the crew’s vessel here, or bind this panel to its existing vehicle actor or deck-plan scene.</p><p><strong>Ship name:</strong> Unassigned<br><strong>Class:</strong> —<br><strong>Home port:</strong> —<br><strong>Current status:</strong> —</p><h3>Deck plans and upgrades</h3><p>Add links to ship scenes, upgrades and relevant documents.</p>"],
  map:["Galactic chart", "<h2>Navigation</h2><p>The desk’s star chart is a fictional schematic, not a canon galaxy map. Insert your preferred map image here, or bind the panel to an existing map scene.</p><h3>Known destinations</h3><ul><li>Current location: —</li><li>Next destination: —</li><li>Safe ports: —</li></ul>"],
  cargo:["Supply ledger", "<h2>Group inventory</h2><p><strong>Shared credits:</strong> —</p><table><thead><tr><th>Item</th><th>Quantity</th><th>Location</th></tr></thead><tbody><tr><td>—</td><td>—</td><td>—</td></tr></tbody></table><h3>Requisition requests</h3><p>Record pending requests here. This is a manual ledger; bind to a shared inventory actor if your world uses one.</p>"],
  duty:["Duty roster", "<h2>Alliance Duty</h2><p>Record the current campaign Duty values and contribution rank. This journal is a manual record, not a synchronized system mechanic.</p><table><thead><tr><th>Operative</th><th>Duty category</th><th>Value</th></tr></thead><tbody><tr><td>01</td><td>—</td><td>—</td></tr><tr><td>02</td><td>—</td><td>—</td></tr><tr><td>03</td><td>—</td><td>—</td></tr><tr><td>04</td><td>—</td><td>—</td></tr></tbody></table><p><strong>Contribution rank:</strong> —</p>"],
  destiny:["Destiny log", "<h2>Destiny Pool record</h2><p><strong>Light Side:</strong> —<br><strong>Dark Side:</strong> —</p><p>This is an optional manual reference. Use your FFG system’s normal Destiny Pool controls for actual play.</p>"],
  mission:["Mission brief", "<h2>Alliance Intelligence // Sealed Stars</h2><p><strong>Operation:</strong> Awaiting assignment<br><strong>Classification:</strong> Field personnel only</p><h3>Situation</h3><p>Insert your campaign briefing here.</p><h3>Primary objectives</h3><ul><li>—</li></ul><h3>Secondary objectives</h3><ul><li>—</li></ul><h3>Extraction / rewards</h3><p>—</p>"],
  log:["Session archive", "<h2>After-action reports</h2><h3>Session 01 — Pending</h3><p><strong>Date:</strong> —<br><strong>Location:</strong> —</p><p>Record the events, discoveries and unresolved threads from each session here.</p>"],
  contacts:["Contacts and intelligence", "<h2>Intelligence network</h2><table><thead><tr><th>Contact</th><th>Affiliation</th><th>Notes</th></tr></thead><tbody><tr><td>—</td><td>—</td><td>—</td></tr></tbody></table><p>Store only information intended for players in this shared journal. Keep secret GM information in a separate private journal.</p>"]
};
let overlay, animation, dialog, tick=0, installPromise;
const sceneClass = () => CONFIG.Scene.documentClass;
const journalClass = () => CONFIG.JournalEntry.documentClass;
const findDesk = () => game.scenes.find(s => s.getFlag(ID,"desk") === true);
const getLinks = s => s.getFlag(ID,"links") || {};
const isDesk = s => s?.getFlag(ID,"desk") === true;
const permitted = d => game.user.isGM || (d?.documentName === "Scene" ? (d.active === true || (d.navigation === true && d.testUserPermission(game.user,"OBSERVER"))) : d?.testUserPermission(game.user,"LIMITED"));
const warn = m => ui.notifications.warn(`Sealed Stars: ${m}`);
const html = (tag, cls, content) => {const e=document.createElement(tag); if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;};
function sceneData(){return {name:SCENE_NAME, width:WIDTH,height:HEIGHT,padding:0,grid:{type:0,size:100,distance:1,units:""},tokenVision:false,backgroundColor:"#10181c",navigation:true,navName:"Sealed Stars",active:false,ownership:{default:2},thumb:`${ROOT}/assets/thumb.webp`,levels:[{_id:LEVEL,name:"Operations Desk",elevation:{bottom:0,top:100},background:{src:`${ROOT}/assets/console.webp`}}],initialLevel:LEVEL,flags:{[ID]:{desk:true,links:{}}}};}
async function install(){
 if(!game.user.isGM) throw new Error("Only a GM may install the desk.");
 if(installPromise)return installPromise;
 installPromise=(async()=>{
   let scene=findDesk();
   if(!scene)scene=await sceneClass().create(sceneData());
   const links={...getLinks(scene)};
   for(const [key,[title,content]] of Object.entries(JOURNALS)){
     if(Object.hasOwn(links,key))continue;
     let entry=game.journal.find(j=>j.getFlag(ID,"section")===key);
     if(!entry)entry=await journalClass().create({name:`Sealed Stars | ${title}`,ownership:{default:2},flags:{[ID]:{section:key}},pages:[{name:title,type:"text",text:{format:1,content},ownership:{default:-1}}]});
     links[key]=entry.uuid;
   }
   await scene.setFlag(ID,"links",links);
   ui.notifications.info("Sealed Stars installed. Open its scene from the navigation bar; use GM SETUP to link your actors.");
   return scene;
 })();
 try{return await installPromise;}finally{installPromise=null;}
}
function cleanup(){if(tick)cancelAnimationFrame(tick);tick=0;animation?.pause();overlay?.remove();overlay=null;animation=null;dialog?.close();dialog?.remove();dialog=null;}
function position(){
 if(!overlay||!canvas.ready||!isDesk(canvas.scene))return;
 const board=canvas.app?.canvas||canvas.app?.view||document.querySelector("#board");
 const stage=canvas.stage, dim=canvas.dimensions;
 if(!board?.getBoundingClientRect||!stage||!dim){overlay.style.visibility="hidden";tick=requestAnimationFrame(position);return;}
 const r=board.getBoundingClientRect(), screen=canvas.app?.renderer?.screen;
 if(!screen?.width||!screen?.height||!stage.worldTransform){tick=requestAnimationFrame(position);return;}
 const sr=dim.sceneRect||{x:dim.sceneX||0,y:dim.sceneY||0,width:WIDTH,height:HEIGHT};
 // Transform scene-world coordinates to DOM viewport coordinates. Canvas is not assumed to have a 1:1 DPR.
 const t=stage.worldTransform, sx=r.width/screen.width, sy=r.height/screen.height;
 const ox=t.a*sr.x+t.c*sr.y+t.tx, oy=t.b*sr.x+t.d*sr.y+t.ty;
 overlay.style.transform=`matrix(${t.a*sx*sr.width/WIDTH},${t.b*sy*sr.width/WIDTH},${t.c*sx*sr.height/HEIGHT},${t.d*sy*sr.height/HEIGHT},${r.left+ox*sx},${r.top+oy*sy})`;
 overlay.style.visibility="visible";
 tick=requestAnimationFrame(position);
}
async function openSlot(slot,scene){
 if(slot.key==="setup"){if(game.user.isGM)await setup(scene);return;}
 const uuid=getLinks(scene)[slot.key];
 if(!uuid){if(game.user.isGM)await setup(scene);else warn("This console entry has not been assigned by your GM.");return;}
 const doc=await fromUuid(uuid).catch(()=>null);
 if(!doc){warn("Linked document not found. Ask the GM to update the link.");return;}
 if(!permitted(doc)){warn("You do not have access to this document.");return;}
 if(doc.documentName==="Scene")await doc.view();
 else if(doc.sheet)doc.sheet.render(true);
 else warn("This document has no available sheet.");
}
async function mount(){
 cleanup(); const scene=canvas.scene;if(!isDesk(scene))return;
 const layer=html("div","ss-desk");layer.id="sealed-stars-overlay";layer.setAttribute("aria-label","Sealed Stars operations desk");document.body.append(layer);overlay=layer;
 animation=html("video","ss-holo");animation.src=`${ROOT}/assets/hologram.webm`;animation.muted=true;animation.loop=true;animation.playsInline=true;animation.autoplay=true;animation.setAttribute("aria-hidden","true");
 // Static frame remains visible for reduced-motion clients or if playback is blocked.
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches){layer.append(animation);animation.addEventListener("playing",()=>animation.style.opacity="1");animation.play().catch(()=>{});}
 for(const slot of SLOTS){
   if(slot.type==="GM"&&!game.user.isGM)continue;
   const b=html("button","ss-hotspot");b.type="button";b.title=slot.label;b.setAttribute("aria-label",slot.label);
   Object.assign(b.style,{left:`${slot.x}px`,top:`${slot.y}px`,width:`${slot.w}px`,height:`${slot.h}px`});
   b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();openSlot(slot,scene).catch(err=>{console.error(ID,err);warn(err.message);});});
   layer.append(b);
   if(slot.key.startsWith("crew")){
     const uuid=getLinks(scene)[slot.key];
     if(uuid)fromUuid(uuid).then(a=>{if(!a||!permitted(a)||overlay!==layer)return;
       const img=html("img","ss-portrait");img.src=a.img||"icons/svg/mystery-man.svg";img.alt="";img.onerror=()=>{img.onerror=null;img.src="icons/svg/mystery-man.svg";};
       const name=html("span","ss-name",a.name);const status=html("span","ss-status","IDENTITY VERIFIED");b.append(img,name,status);b.title=a.name;b.setAttribute("aria-label",`Open ${a.name}'s character sheet`);
     }).catch(()=>{});
   }
 }
 position();
}
function listDocuments(slot,scene){
 const result=[];
 if(slot.type==="Any"||slot.type==="Actor")for(const a of game.actors)result.push(a);
 if(slot.type==="Any"||slot.type==="JournalEntry")for(const j of game.journal)result.push(j);
 if(slot.type==="Any")for(const s of game.scenes)if(s.id!==scene.id)result.push(s);
 return result.sort((a,b)=>`${a.documentName} ${a.name}`.localeCompare(`${b.documentName} ${b.name}`));
}
async function setup(scene=findDesk()){
 if(!game.user.isGM)return;
 if(!scene)scene=await install();
 dialog?.close();dialog?.remove();
 const d=html("dialog","ss-dialog");dialog=d;
 const title=html("h2",null,"Sealed Stars · GM setup");d.append(title,html("p",null,"Bind the console to documents already in your world. Existing permissions are respected. Give players access to the actors, journals and scenes you want them to open."));
 const form=html("form","ss-form"); const selects=new Map();const old=getLinks(scene);
 for(const slot of SLOTS.filter(s=>s.type!=="GM")){
   const row=html("label","ss-field");row.append(html("span",null,slot.label));const select=html("select");const empty=html("option",null,"— Unassigned —");empty.value="";select.append(empty);
   for(const doc of listDocuments(slot,scene)){const o=html("option",null,`${doc.documentName}: ${doc.name}`);o.value=doc.uuid;select.append(o);}
   if(old[slot.key]&&![...select.options].some(o=>o.value===old[slot.key])){const o=html("option",null,`Existing link (not listed): ${old[slot.key]}`);o.value=old[slot.key];select.append(o);}
   select.value=old[slot.key]||"";row.append(select);form.append(row);selects.set(slot.key,select);
 }
 const actions=html("div","ss-actions");const cancel=html("button",null,"Cancel");cancel.type="button";cancel.onclick=()=>d.close();const save=html("button",null,"Save bindings");save.type="submit";actions.append(cancel,save);form.append(actions);d.append(form);document.body.append(d);
 d.addEventListener("close",()=>{d.remove();if(dialog===d)dialog=null;});
 form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{const links={};for(const [k,v] of selects)links[k]=v.value;await scene.setFlag(ID,"links",links);if(d.open)d.close();ui.notifications.info("Sealed Stars bindings saved.");}catch(err){warn(err.message);save.disabled=false;}};
 d.showModal();
}
Hooks.once("init",()=>{game.modules.get(ID).api={install,setup};});
Hooks.once("ready",async()=>{if(game.user.isGM&&(!findDesk()||Object.keys(JOURNALS).some(key=>!Object.hasOwn(getLinks(findDesk()),key)))){try{await install();}catch(e){console.error(ID,e);warn(`Install incomplete: ${e.message}. See README for retry macro.`);}}});
Hooks.on("canvasReady",()=>mount());
Hooks.on("canvasTearDown",()=>cleanup());
Hooks.on("updateScene",(scene,changes)=>{if(canvas.ready&&canvas.scene?.id===scene.id&&changes.flags?.[ID])mount();});
Hooks.on("updateActor",()=>{if(canvas.ready&&isDesk(canvas.scene))mount();});
