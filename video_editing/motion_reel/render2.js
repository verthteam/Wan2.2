const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,html,cfgf,outdir,a,b,...times]=process.argv; const SPEED=+(process.env.SPEED||1);
(async()=>{const br=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await br.newPage({viewport:{width:1080,height:1920}});
pg.on('pageerror',e=>console.error('PAGEERR',e.message));
await pg.goto('file://'+path.resolve(html));await pg.evaluate(c=>window.setup(c),JSON.parse(fs.readFileSync(cfgf)));
fs.mkdirSync(outdir,{recursive:true});
const list=times.length?times.map(Number).map(t=>[t,'t_'+t]):Array.from({length:+b-+a},(_,k)=>[(+a+k)/30*SPEED,String(+a+k).padStart(5,'0')]);
for(const [t,name] of list){const d=await pg.evaluate(t=>window.frame(t),t);fs.writeFileSync(path.join(outdir,name+'.png'),Buffer.from(d.split(',')[1],'base64'));}
await br.close();})();
