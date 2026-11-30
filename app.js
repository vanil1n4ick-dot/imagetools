const $ = (s) => document.querySelector(s);
const translations = {
 en:{navTools:"Tools",navAbout:"About",eyebrow:"FREE ONLINE TOOLS · PRIVATE BY DESIGN",heroTitle:'Everything you need<br>for your <span class="green">images.</span>',heroText:"Simple, powerful image and QR tools that run right in your browser. No uploads. No account. No fuss.",tryCompressor:"Try Image Compressor",trust1:"100% browser-based",trust2:"No registration",trust3:"Free to use",compressTitle:"Image Compressor",compressDesc:"Reduce image file size while keeping good visual quality.",dropTitle:"Drop an image here",dropText:"or choose a file from your device",chooseFile:"Choose image",fileLimit:"JPG, PNG or WebP · Up to 20 MB",remove:"Remove",quality:"Quality",outputFormat:"Output format",compressButton:"Compress image",privacy:"Your image never leaves your device. Processing happens locally in your browser.",moreTitle:"Explore all tools",moreDesc:"A growing collection of useful tools, all in one place.",aboutTitle:"Your files stay yours.",aboutText:"ImageTools is designed around privacy and simplicity. Image processing happens on your device, so your photos are not uploaded to our servers."},
 uk:{navTools:"Інструменти",navAbout:"Про сайт",eyebrow:"БЕЗКОШТОВНІ ОНЛАЙН-ІНСТРУМЕНТИ · ПРИВАТНІСТЬ",heroTitle:'Усе необхідне<br>для твоїх <span class="green">зображень.</span>',heroText:"Прості й потужні інструменти для зображень та QR-кодів, які працюють прямо у браузері. Без завантаження файлів на сервер.",tryCompressor:"Спробувати стиснення",trust1:"Обробка у браузері",trust2:"Без реєстрації",trust3:"Безкоштовно",compressTitle:"Стиснення зображень",compressDesc:"Зменшуй розмір файлів, зберігаючи хорошу якість.",dropTitle:"Перетягни зображення сюди",dropText:"або вибери файл на пристрої",chooseFile:"Вибрати зображення",fileLimit:"JPG, PNG або WebP · До 20 МБ",remove:"Видалити",quality:"Якість",outputFormat:"Формат результату",compressButton:"Стиснути зображення",privacy:"Зображення не залишає твій пристрій. Обробка відбувається локально у браузері.",moreTitle:"Усі інструменти",moreDesc:"Колекція корисних інструментів в одному місці.",aboutTitle:"Твої файли залишаються твоїми.",aboutText:"ImageTools створений із фокусом на приватність і простоту. Зображення обробляються на твоєму пристрої та не завантажуються на наші сервери."}
};
let lang = "en", originalFile = null, originalUrl = null;
const toolItems = [
["▧","Image Compressor","Reduce image file size","ready"],["◈","PNG Compressor","Optimize PNG images","soon"],["▧","JPG Compressor","Compress JPG photos","soon"],["⇄","WebP Converter","Convert images to WebP","ready"],
["⇢","PNG to JPG","Convert PNG files to JPG","ready"],["⇠","JPG to PNG","Convert JPG files to PNG","ready"],["↔","Image Resizer","Change image dimensions","ready"],["▣","Image Cropper","Crop images precisely","soon"],
["↻","Image Rotator","Rotate images","ready"],["⇋","Image Flipper","Flip images horizontally","ready"],["◌","Image Blur","Blur parts of an image","soon"],["◉","Color Picker","Pick colors from images","ready"],
["{ }","Image to Base64","Encode images as Base64","ready"],["✎","Image Watermark","Add a watermark","soon"],["▤","Aspect Ratio","Calculate image proportions","ready"],["▦","QR Generator","Create custom QR codes","ready"],
["⌁","Wi-Fi QR","Share Wi-Fi access easily","ready"],["↗","URL QR","Turn links into QR codes","ready"],["T","Text QR","Create QR codes from text","ready"],["✉","Email QR","Create email QR codes","ready"],
["☎","Phone QR","Create phone QR codes","ready"],["▤","SMS QR","Create SMS QR codes","soon"],["▣","vCard QR","Share contact details","soon"],["⌗","QR Scanner","Scan a QR code","soon"],["⌕","QR Decoder","Read QR codes from images","ready"]
];
function renderTools(){ $("#toolGrid").innerHTML=toolItems.map(([icon,name,desc,status])=>`<article class="tool-card ${status==='soon'?'soon':''}" data-name="${name}" ${status==='ready'?'tabindex="0" role="button"':''}><div class="tool-icon">${icon}</div><strong>${name}</strong><small>${status==='ready'?'Available now':desc+' · Coming soon'}</small></article>`).join(""); }
function setLanguage(){document.documentElement.lang=lang;document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[lang][key])el.innerHTML=translations[lang][key]});$("#language").textContent=lang==="en"?"UA":"EN";document.dispatchEvent(new Event("langchange"));}
$("#language").addEventListener("click",()=>{lang=lang==="en"?"uk":"en";setLanguage()});
$("#theme").addEventListener("click",()=>document.body.classList.toggle("light"));
$("#year").textContent=new Date().getFullYear();
renderTools();
const input=$("#fileInput"), zone=$("#dropzone");
$("#chooseFile").addEventListener("click",()=>input.click());
input.addEventListener("change",()=>{if(input.files[0])loadFile(input.files[0]);});
["dragenter","dragover"].forEach(e=>zone.addEventListener(e,ev=>{ev.preventDefault();zone.classList.add("drag")}));
["dragleave","drop"].forEach(e=>zone.addEventListener(e,ev=>{ev.preventDefault();zone.classList.remove("drag")}));
zone.addEventListener("drop",ev=>{const f=ev.dataTransfer.files[0];if(f)loadFile(f)});
function loadFile(file){
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)){alert("Please choose a JPG, PNG or WebP image.");return}
 if(file.size>20*1024*1024){alert("File is larger than 20 MB.");return}
 originalFile=file;if(originalUrl)URL.revokeObjectURL(originalUrl);originalUrl=URL.createObjectURL(file);
 $("#preview").src=originalUrl;$("#fileName").textContent=file.name;$("#fileMeta").textContent=`${(file.size/1024).toFixed(1)} KB`;
 zone.classList.add("hidden");$("#editor").classList.remove("hidden");$("#result").classList.add("hidden");
}
$("#quality").addEventListener("input",()=>$("#qualityValue").textContent=$("#quality").value+"%");
$("#removeFile").addEventListener("click",()=>{originalFile=null;input.value="";$("#editor").classList.add("hidden");zone.classList.remove("hidden");$("#result").classList.add("hidden");});
$("#compress").addEventListener("click",async()=>{
 if(!originalFile)return;const btn=$("#compress");btn.disabled=true;btn.textContent=lang==="uk"?"Обробка…":"Processing…";
 try{
  const img=new Image();img.src=originalUrl;await img.decode();
  const canvas=document.createElement("canvas");canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  canvas.getContext("2d").drawImage(img,0,0);
  const mime=$("#format").value;const quality=Number($("#quality").value)/100;
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,mime,mime==="image/png"?undefined:quality));
  if(!blob)throw new Error("Could not create output image.");
  const ext=mime==="image/jpeg"?"jpg":mime==="image/png"?"png":"webp";
  const url=URL.createObjectURL(blob);const saved=Math.max(0,(1-blob.size/originalFile.size)*100);
  const result=$("#result");result.classList.remove("hidden");
  result.innerHTML=`${lang==="uk"?"Готово":"Done"} · ${(blob.size/1024).toFixed(1)} KB · ${saved.toFixed(1)}% ${lang==="uk"?"менше":"smaller"}<br><a href="${url}" download="${originalFile.name.replace(/\.[^.]+$/,'')}-optimized.${ext}">${lang==="uk"?"Завантажити результат ↓":"Download optimized image ↓"}</a>`;
 }catch(err){$("#result").classList.remove("hidden");$("#result").textContent=err.message}
 finally{btn.disabled=false;btn.textContent=translations[lang].compressButton}
});
