// screenshots for review: node shots.cjs <out dir>
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const out=process.argv[2]||'shots';fs.mkdirSync(out,{recursive:true});
const T={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,q.url.split('?')[0].replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(b)})}).listen(0);
(async()=>{const U=`http://localhost:${srv.address().port}/`,b=await chromium.launch();
 const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log('CON',m.text()));
 await p.goto(U);await p.waitForTimeout(3600);await p.screenshot({path:out+'/desk.png'});
 for(const en of [0,1]){if(en)await p.click('#gen');
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,60))}});await p.waitForTimeout(600);
  const bad=await p.evaluate(()=>[...document.querySelectorAll('.hold')].flatMap((h,k)=>{const F=h.querySelector('.app').getBoundingClientRect(),o=[];h.querySelectorAll('.app *').forEach(e=>{const c=getComputedStyle(e);if(e.closest('.hs,svg,.mc .f,.ghd,.oh .e'))return;const r=e.getBoundingClientRect();if(e.children.length==0&&e.textContent.trim()&&(r.left<F.left-1||r.right>F.right+1))o.push(k+' out: '+e.textContent);if(e.scrollWidth>e.clientWidth+2&&e.clientWidth&&c.display!='inline'&&!e.matches('.shb,.sc,.val,.orb,.big')&&e.textContent.trim())o.push(k+' wide: '+e.className+' '+e.textContent.slice(0,40))});return o}));console.log(en?'EN':'AR',bad.length?bad:'no overflow');
  const g=await p.$$('#gal .gs');for(let k=0;k<g.length;k++)await g[k].screenshot({path:`${out}/${en?'en':'ar'}${k+1}.png`})}
 await b.close();srv.close()})();
