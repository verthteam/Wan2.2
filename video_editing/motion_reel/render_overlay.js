const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const [,,html,caps,outdir,a,b,...times]=process.argv;
(async()=>{const br=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await br.newPage({viewport:{width:1080,height:1920}});
await pg.goto('file://'+path.resolve(html));await pg.evaluate(c=>window.setup(c),JSON.parse(fs.readFileSync(caps)));
fs.mkdirSync(outdir,{recursive:true});
const list=times.length?times.map(Number).map(t=>[t,'t_'+t]):Array.from({length:+b-+a},(_,k)=>[(+a+k)/30*(+(process.env.SPEED||1)),String(+a+k).padStart(5,'0')]);
for(const [t,name] of list){const d=await pg.evaluate(t=>window.frame(t),t);fs.writeFileSync(path.join(outdir,name+'.png'),Buffer.from(d.split(',')[1],'base64'));}
await br.close();})();
