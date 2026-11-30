(()=>{
const $=s=>document.querySelector(s);
const T=(e,u)=>document.documentElement.lang==="uk"?u:e;
const ws=$("#workspace"),body=$("#wsBody");
const EXT={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
let curName=null,dirty=false;
if(window.qrcode)qrcode.stringToBytes=qrcode.stringToBytesFuncs["UTF-8"];

/* ---------- helpers ---------- */
const toBlob=(c,m,q)=>new Promise(r=>c.toBlob(r,m,m==="image/png"?undefined:q));
function mk(w,h,m){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");if(m==="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,w,h)}x.imageSmoothingQuality="high";return[c,x]}
async function out(c,m,q,suffix){const blob=await toBlob(c,m,q);if(!blob)throw new Error(T("Could not create the image.","Не вдалося створити зображення."));return{blob,w:c.width,h:c.height,suffix}}
const mimeOf=f=>{const v=$("#c_fmt")?.value;return !v||v==="keep"?f.type:v};
function dl(blob,name){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const copy=(t,b)=>navigator.clipboard.writeText(t).then(()=>{const o=b.textContent;b.textContent=T("Copied ✓","Скопійовано ✓");setTimeout(()=>b.textContent=o,1500)});
const fmtSel=()=>`<label class="field-label" for="c_fmt">${T("Output format","Формат результату")}</label><select id="c_fmt"><option value="keep">${T("Same as original","Як в оригіналу")}</option><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select>`;
const qual=()=>`<label class="field-label" for="c_q"><span>${T("Quality","Якість")}</span><strong id="c_qv">90%</strong></label><input id="c_q" type="range" min="10" max="100" value="90">`;
body.addEventListener("input",e=>{dirty=true;if(e.target.id==="c_q")$("#c_qv").textContent=e.target.value+"%"});

function pickerHTML(){return `<div class="upload-area" id="wsDrop"><input id="wsFile" type="file" accept="image/png,image/jpeg,image/webp" hidden><div class="upload-icon">↑</div><h3>${T("Drop an image here","Перетягни зображення сюди")}</h3><p>${T("or choose a file from your device","або вибери файл на пристрої")}</p><button class="primary" id="wsChoose" type="button">${T("Choose image","Вибрати зображення")}</button><small>${T("JPG, PNG or WebP · Up to 20 MB","JPG, PNG або WebP · До 20 МБ")}</small></div>`}
function bindPicker(onFile){const d=$("#wsDrop"),f=$("#wsFile");$("#wsChoose").onclick=()=>f.click();f.onchange=()=>f.files[0]&&onFile(f.files[0]);
 ["dragenter","dragover"].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.add("drag")}));
 ["dragleave","drop"].forEach(e=>d.addEventListener(e,ev=>{ev.preventDefault();d.classList.remove("drag")}));
 d.addEventListener("drop",ev=>{const x=ev.dataTransfer.files[0];x&&onFile(x)})}
function loadImg(file){return new Promise((res,rej)=>{
 if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20*1048576)return rej(new Error(T("Choose a JPG, PNG or WebP image up to 20 MB.","Вибери JPG, PNG або WebP до 20 МБ.")));
 const url=URL.createObjectURL(file),img=new Image();img.onload=()=>res({img,url});img.onerror=()=>rej(new Error(T("Could not read the image.","Не вдалося прочитати зображення.")));img.src=url})}
const removeBtn=()=>`<button class="text-button" id="wsRemove" type="button">${T("Remove","Видалити")}</button>`;
function resetPicker(){dirty=false;$("#wsFile").value="";$("#wsEditor").classList.add("hidden");$("#wsDrop").classList.remove("hidden")}

function showResult(r,o,file){r.classList.remove("hidden");r.textContent="";
 if(o.text!==undefined){const ta=document.createElement("textarea");ta.readOnly=true;ta.rows=6;ta.value=o.text;const b=document.createElement("button");b.className="primary";b.type="button";b.textContent=T("Copy","Копіювати");b.onclick=()=>copy(o.text,b);r.append(ta,b);return}
 const url=URL.createObjectURL(o.blob),im=new Image();im.src=url;im.className="res-img";im.alt="";
 const p=document.createElement("div");p.textContent=`${T("Done","Готово")} · ${o.w}×${o.h} · ${(o.blob.size/1024).toFixed(1)} KB`;
 const a=document.createElement("a");a.href=url;a.download=file.name.replace(/\.[^.]+$/,"")+"-"+o.suffix+"."+(EXT[o.blob.type]||"png");a.textContent=T("Download ↓","Завантажити ↓");r.append(im,p,a)}

/* ---------- generic image tool ---------- */
function imageTool(cfg){
 dirty=false;
 body.innerHTML=pickerHTML()+`<div class="editor hidden" id="wsEditor"><div class="preview-wrap"><img id="wsPrev" alt=""></div><div class="settings"><div class="file-line"><div><strong id="wsName"></strong><small id="wsMeta"></small></div>${removeBtn()}</div>${cfg.controls()}<button class="primary full" id="wsRun" type="button">${cfg.button}</button><div class="result hidden" id="wsRes" aria-live="polite"></div></div></div>`;
 let file,img,url;
 bindPicker(async f=>{try{({img,url}=await loadImg(f));file=f;dirty=true;
  $("#wsPrev").src=url;$("#wsName").textContent=f.name;$("#wsMeta").textContent=`${img.naturalWidth}×${img.naturalHeight} · ${(f.size/1024).toFixed(1)} KB`;
  $("#wsDrop").classList.add("hidden");$("#wsEditor").classList.remove("hidden");$("#wsRes").classList.add("hidden");cfg.init&&cfg.init(img)}catch(e){alert(e.message)}});
 $("#wsRemove").onclick=resetPicker;
 $("#wsRun").onclick=async()=>{const b=$("#wsRun"),r=$("#wsRes");b.disabled=true;try{showResult(r,await cfg.run(img,file),file)}catch(e){r.classList.remove("hidden");r.textContent=e.message}finally{b.disabled=false}};
}

const resizer=()=>imageTool({button:T("Resize image","Змінити розмір"),
 controls:()=>`<div class="row"><div><label class="field-label" for="c_w">${T("Width","Ширина")} (px)</label><input id="c_w" type="number" min="1" max="10000"></div><div><label class="field-label" for="c_h">${T("Height","Висота")} (px)</label><input id="c_h" type="number" min="1" max="10000"></div></div><label class="check"><input id="c_lock" type="checkbox" checked> ${T("Keep proportions","Зберігати пропорції")}</label>`+fmtSel()+qual(),
 init(img){const r=img.naturalWidth/img.naturalHeight;$("#c_w").value=img.naturalWidth;$("#c_h").value=img.naturalHeight;
  $("#c_w").oninput=()=>{if($("#c_lock").checked)$("#c_h").value=Math.round($("#c_w").value/r)};
  $("#c_h").oninput=()=>{if($("#c_lock").checked)$("#c_w").value=Math.round($("#c_h").value*r)}},
 async run(img,file){const w=Math.round($("#c_w").value),h=Math.round($("#c_h").value);
  if(!(w>0&&h>0&&w<=10000&&h<=10000))throw new Error(T("Enter a size from 1 to 10000 px.","Вкажи розмір від 1 до 10000 px."));
  const m=mimeOf(file),[c,x]=mk(w,h,m);x.drawImage(img,0,0,w,h);return out(c,m,$("#c_q").value/100,"resized")}});

const converter=m=>()=>imageTool({button:T("Convert","Конвертувати"),
 controls:()=>m==="image/png"?"":qual(),
 async run(img,file){const[c,x]=mk(img.naturalWidth,img.naturalHeight,m);x.drawImage(img,0,0);return out(c,m,($("#c_q")?.value||90)/100,"converted")}});

const transformer=(preset)=>()=>imageTool({button:T("Apply","Застосувати"),
 controls:()=>`<label class="field-label" for="c_rot">${T("Rotate","Поворот")}</label><select id="c_rot"><option value="0">0°</option><option value="90">90° ${T("clockwise","за годинниковою")}</option><option value="180">180°</option><option value="270">90° ${T("counter-clockwise","проти годинникової")}</option></select><label class="check"><input id="c_fh" type="checkbox"> ${T("Flip horizontally","Віддзеркалити горизонтально")}</label><label class="check"><input id="c_fv" type="checkbox"> ${T("Flip vertically","Віддзеркалити вертикально")}</label>`+fmtSel(),
 init(){$("#c_rot").value=preset.rot||0;$("#c_fh").checked=!!preset.fh},
 async run(img,file){const rot=+$("#c_rot").value,sw=rot%180!==0,W=img.naturalWidth,H=img.naturalHeight,m=mimeOf(file);
  const[c,x]=mk(sw?H:W,sw?W:H,m);x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);x.scale($("#c_fh").checked?-1:1,$("#c_fv").checked?-1:1);x.drawImage(img,-W/2,-H/2);return out(c,m,.92,"edited")}});

const base64Tool=()=>imageTool({button:T("Encode to Base64","Закодувати в Base64"),controls:()=>"",
 run:(img,file)=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res({text:r.result});r.onerror=()=>rej(new Error(T("Could not read the file.","Не вдалося прочитати файл.")));r.readAsDataURL(file)})});

/* ---------- color picker ---------- */
function colorTool(){
 dirty=false;
 body.innerHTML=pickerHTML()+`<div class="editor hidden" id="wsEditor"><div class="preview-wrap"><canvas id="cp" class="cp-canvas"></canvas></div><div class="settings"><div class="file-line"><p class="muted">${T("Click the image to pick a color.","Клікни на зображення, щоб вибрати колір.")}</p>${removeBtn()}</div><div id="cpOut"></div></div></div>`;
 const cv=$("#cp"),ctx=cv.getContext("2d",{willReadFrequently:true});
 bindPicker(async f=>{try{const{img}=await loadImg(f);cv.width=img.naturalWidth;cv.height=img.naturalHeight;ctx.drawImage(img,0,0);$("#cpOut").textContent="";dirty=true;
  $("#wsDrop").classList.add("hidden");$("#wsEditor").classList.remove("hidden")}catch(e){alert(e.message)}});
 $("#wsRemove").onclick=resetPicker;
 cv.addEventListener("click",e=>{const r=cv.getBoundingClientRect(),x=Math.min(cv.width-1,Math.floor((e.clientX-r.left)*cv.width/r.width)),y=Math.min(cv.height-1,Math.floor((e.clientY-r.top)*cv.height/r.height));
  const[R,G,B]=ctx.getImageData(x,y,1,1).data,hex="#"+[R,G,B].map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase();
  const b=document.createElement("button");b.type="button";b.className="swatch";b.style.setProperty("--c",hex);b.innerHTML=`<i></i><span>${hex} · rgb(${R}, ${G}, ${B})</span>`;b.onclick=()=>copy(hex,b.querySelector("span"));
  const o=$("#cpOut");o.prepend(b);while(o.children.length>8)o.lastChild.remove()});
}

/* ---------- aspect ratio ---------- */
function ratioTool(){
 body.innerHTML=`<div class="editor"><div class="preview-wrap"><div id="arBox" class="ar-box"></div></div><div class="settings"><div class="row"><div><label class="field-label" for="ar_w">${T("Width","Ширина")}</label><input id="ar_w" type="number" min="1" value="1920"></div><div><label class="field-label" for="ar_h">${T("Height","Висота")}</label><input id="ar_h" type="number" min="1" value="1080"></div></div><div class="result" id="arOut"></div><label class="field-label" for="ar_n">${T("Scale to new width","Масштабувати до нової ширини")}</label><input id="ar_n" type="number" min="1" value="800"><div class="result" id="arNew"></div></div></div>`;
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const upd=()=>{const w=+$("#ar_w").value,h=+$("#ar_h").value,n=+$("#ar_n").value,box=$("#arBox");
  if(!(w>0&&h>0)){$("#arOut").textContent="—";$("#arNew").textContent="—";return}
  const g=gcd(Math.round(w),Math.round(h));
  $("#arOut").textContent=`${T("Ratio","Пропорція")}: ${Math.round(w)/g}:${Math.round(h)/g} (${(w/h).toFixed(3)})`;
  $("#arNew").textContent=n>0?`${Math.round(n)} × ${Math.round(n*h/w)} px`:"—";
  box.style.aspectRatio=`${w}/${h}`;if(w>=h){box.style.width="min(260px,100%)";box.style.height="auto"}else{box.style.height="200px";box.style.width="auto"}};
 ["ar_w","ar_h","ar_n"].forEach(i=>$("#"+i).addEventListener("input",upd));upd();
}

/* ---------- QR generator ---------- */
const wifiEsc=s=>String(s).replace(/([\\;,:"])/g,"\\$1");
const QT={
 url:{en:"URL",uk:"Посилання",f:[["v","Link","Посилання","url","https://example.com"]],build:g=>g.v},
 text:{en:"Text",uk:"Текст",f:[["v","Text","Текст","textarea",""]],build:g=>g.v},
 wifi:{en:"Wi-Fi",uk:"Wi-Fi",f:[["s","Network name (SSID)","Назва мережі (SSID)","text",""],["p","Password","Пароль","text",""],["e","Security","Захист","select","WPA|WEP|nopass"]],build:g=>g.s?`WIFI:T:${g.e};S:${wifiEsc(g.s)};${g.e==="nopass"?"":"P:"+wifiEsc(g.p)+";"};`:""},
 email:{en:"Email",uk:"Email",f:[["to","Email address","Адреса email","text",""],["sub","Subject","Тема","text",""],["bd","Message","Повідомлення","textarea",""]],build:g=>{if(!g.to)return"";const q=[g.sub&&"subject="+encodeURIComponent(g.sub),g.bd&&"body="+encodeURIComponent(g.bd)].filter(Boolean).join("&");return"mailto:"+g.to+(q?"?"+q:"")}},
 phone:{en:"Phone",uk:"Телефон",f:[["v","Phone number","Номер телефону","text","+380..."]],build:g=>g.v?"tel:"+g.v.replace(/\s+/g,""):""},
 sms:{en:"SMS",uk:"SMS",f:[["n","Phone number","Номер телефону","text","+380..."],["m","Message","Повідомлення","textarea",""]],build:g=>g.n?`SMSTO:${g.n.replace(/\s+/g,"")}:${g.m||""}`:""}
};
function qrTool(type0){
 let type=type0||"url",last=null;
 body.innerHTML=`<div class="editor"><div class="preview-wrap"><canvas id="qrc" class="qr-canvas" width="300" height="300"></canvas></div><div class="settings"><label class="field-label" for="qt">${T("QR type","Тип QR-коду")}</label><select id="qt">${Object.keys(QT).map(k=>`<option value="${k}">${T(QT[k].en,QT[k].uk)}</option>`).join("")}</select><div id="qf"></div><div class="row"><div><label class="field-label" for="qfg">${T("Color","Колір")}</label><input id="qfg" type="color" value="#000000"></div><div><label class="field-label" for="qbg">${T("Background","Фон")}</label><input id="qbg" type="color" value="#ffffff"></div></div><label class="field-label" for="qec">${T("Error correction","Корекція помилок")}</label><select id="qec"><option value="L">L (7%)</option><option value="M" selected>M (15%)</option><option value="Q">Q (25%)</option><option value="H">H (30%)</option></select><div class="btnrow"><button class="primary" id="qdp" type="button">PNG ↓</button><button class="ghost pad" id="qds" type="button">SVG ↓</button></div><p class="muted" id="qerr"></p></div></div>`;
 const fields=()=>{const d=QT[type];$("#qt").value=type;$("#qf").innerHTML=d.f.map(([id,en,uk,t,x])=>{const l=`<label class="field-label" for="q_${id}">${T(en,uk)}</label>`;
  if(t==="textarea")return l+`<textarea id="q_${id}" rows="3" placeholder="${x}"></textarea>`;
  if(t==="select")return l+`<select id="q_${id}">${x.split("|").map(o=>`<option value="${o}">${o==="nopass"?T("None","Без пароля"):o}</option>`).join("")}</select>`;
  return l+`<input id="q_${id}" type="${t==="url"?"text":t}" placeholder="${x}">`}).join("");draw()};
 function draw(){const d=QT[type],g={};d.f.forEach(([id])=>g[id]=($("#q_"+id)?.value||"").trim());
  let s=d.build(g);const c=$("#qrc"),x=c.getContext("2d");last=null;$("#qerr").textContent="";
  if(!s){c.width=c.height=300;x.fillStyle=$("#qbg").value;x.fillRect(0,0,300,300);$("#qdp").disabled=$("#qds").disabled=true;return}
  try{const q=qrcode(0,$("#qec").value);q.addData(s);q.make();const n=q.getModuleCount(),m=Math.max(4,Math.floor(1000/(n+8))),W=(n+8)*m;
   c.width=c.height=W;x.fillStyle=$("#qbg").value;x.fillRect(0,0,W,W);x.fillStyle=$("#qfg").value;
   let path="";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k)){x.fillRect((k+4)*m,(r+4)*m,m,m);path+=`M${k+4} ${r+4}h1v1h-1z`}
   last={n,path};$("#qdp").disabled=$("#qds").disabled=false}
  catch(e){$("#qdp").disabled=$("#qds").disabled=true;$("#qerr").textContent=T("This is too long for a QR code. Shorten it or lower the error correction.","Занадто довго для QR-коду. Скороти дані або зменш корекцію помилок.")}}
 $("#qt").onchange=()=>{type=$("#qt").value;fields()};
 body.querySelector(".settings").addEventListener("input",draw);
 $("#qdp").onclick=async()=>{const b=await toBlob($("#qrc"),"image/png");b&&dl(b,"qr-"+type+".png")};
 $("#qds").onclick=()=>{if(!last)return;const sz=last.n+8;dl(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${sz} ${sz}" shape-rendering="crispEdges"><rect width="${sz}" height="${sz}" fill="${$("#qbg").value}"/><path d="${last.path}" fill="${$("#qfg").value}"/></svg>`],{type:"image/svg+xml"}),"qr-"+type+".svg")};
 fields();
}

/* ---------- QR decoder ---------- */
function decodeTool(){
 dirty=false;
 body.innerHTML=pickerHTML()+`<div class="editor hidden" id="wsEditor"><div class="preview-wrap"><img id="wsPrev" alt=""></div><div class="settings"><div class="file-line"><span></span>${removeBtn()}</div><div class="result" id="wsRes" aria-live="polite"></div></div></div>`;
 bindPicker(async f=>{try{const{img,url}=await loadImg(f);dirty=true;$("#wsPrev").src=url;
  $("#wsDrop").classList.add("hidden");$("#wsEditor").classList.remove("hidden");
  const sc=Math.min(1,2000/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.round(img.naturalWidth*sc),h=Math.round(img.naturalHeight*sc);
  const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(img,0,0,w,h);
  const code=window.jsQR&&jsQR(x.getImageData(0,0,w,h).data,w,h),r=$("#wsRes");r.textContent="";
  if(!code){r.textContent=T("No QR code found. Try a sharper or closer image.","QR-код не знайдено. Спробуй чіткіше або більше зображення.");return}
  const p=document.createElement("p");p.textContent=code.data;r.append(p);
  if(/^https?:\/\//i.test(code.data)){const a=document.createElement("a");a.href=code.data;a.target="_blank";a.rel="noopener noreferrer";a.textContent=T("Open link ↗","Відкрити посилання ↗");r.append(a,document.createElement("br"))}
  const b=document.createElement("button");b.className="primary";b.type="button";b.textContent=T("Copy","Копіювати");b.onclick=()=>copy(code.data,b);r.append(b)}catch(e){alert(e.message)}});
 $("#wsRemove").onclick=resetPicker;
}

/* ---------- registry ---------- */
const TOOLS={
 "Image Resizer":["Зміна розміру","Change image dimensions","Змінюй розмір зображення у пікселях",resizer],
 "WebP Converter":["WebP конвертер","Convert images to WebP","Конвертуй JPG і PNG у WebP",converter("image/webp")],
 "PNG to JPG":["PNG у JPG","Convert PNG files to JPG","Конвертуй PNG у JPG",converter("image/jpeg")],
 "JPG to PNG":["JPG у PNG","Convert JPG files to PNG","Конвертуй JPG у PNG без втрат",converter("image/png")],
 "Image Rotator":["Поворот зображень","Rotate images","Повертай зображення на 90°, 180° або 270°",transformer({rot:90})],
 "Image Flipper":["Віддзеркалення","Flip images horizontally or vertically","Віддзеркалюй зображення",transformer({fh:true})],
 "Image to Base64":["Зображення в Base64","Encode images as Base64","Отримай Data URL зі зображення",base64Tool],
 "Color Picker":["Піпетка кольору","Pick colors from images","Клікни на зображення й отримай HEX та RGB",colorTool],
 "Aspect Ratio":["Співвідношення сторін","Calculate image proportions","Порахуй пропорції та нові розміри",ratioTool],
 "QR Generator":["QR-генератор","Create custom QR codes","Створюй QR-коди з власними кольорами",()=>qrTool("url")],
 "Wi-Fi QR":["Wi-Fi QR","Share Wi-Fi access easily","QR-код для підключення до Wi-Fi",()=>qrTool("wifi")],
 "URL QR":["QR для посилання","Turn links into QR codes","Перетвори посилання на QR-код",()=>qrTool("url")],
 "Text QR":["QR з тексту","Create QR codes from text","Створи QR-код з тексту",()=>qrTool("text")],
 "Email QR":["Email QR","Create email QR codes","QR-код для листа",()=>qrTool("email")],
 "Phone QR":["QR для телефону","Create phone QR codes","QR-код для дзвінка",()=>qrTool("phone")],
 "SMS QR":["SMS QR","Create SMS QR codes","QR-код для SMS",()=>qrTool("sms")],
 "QR Decoder":["QR-декодер","Read QR codes from images","Прочитай QR-код із зображення",decodeTool]
};
function setTitles(){const t=TOOLS[curName];if(!t)return;$("#wsTitle").textContent=T(curName,t[0]);$("#wsDesc").textContent=T(t[1],t[2])}
function openTool(name,scroll){const t=TOOLS[name];if(!t)return;curName=name;setTitles();ws.classList.remove("hidden");t[3]();dirty=false;if(scroll)ws.scrollIntoView({behavior:"smooth"})}
$("#toolGrid").addEventListener("click",e=>{const c=e.target.closest(".tool-card:not(.soon)");if(!c)return;const n=c.dataset.name;
 if(n==="Image Compressor")$("#compressor").scrollIntoView({behavior:"smooth"});else openTool(n,true)});
$("#toolGrid").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const c=e.target.closest(".tool-card:not(.soon)");if(c){e.preventDefault();c.click()}}});
$("#wsClose").addEventListener("click",()=>{ws.classList.add("hidden");body.textContent=""});
document.addEventListener("langchange",()=>{if(ws.classList.contains("hidden"))return;if(dirty)setTitles();else openTool(curName,false)});
})();
