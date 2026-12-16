// Transform canvas frames to a uniform world-unit viewport. This intentionally
// does not mirror, erase the room, or claim identical render/presentation time.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import {pathToFileURL} from 'node:url';
export function projectWorld(mode,sample,point){
 const v=sample.view,c=sample.canvas;if(!c||!v||!point)throw Error('Missing view, canvas or world point');
 const cssScale=mode==='original'?v.zoom:c.width/v.width,scale=cssScale*c.bufferWidth/c.width;
 if(!Number.isFinite(scale)||scale<=0)throw Error('Invalid uniform camera scale');
 if(mode==='modular'&&Math.abs(c.width/v.width-c.height/v.height)>1e-5)throw Error('Nonuniform camera; refusing to distort');
 const left=mode==='original'?v.left:v.x,top=mode==='original'?v.top:v.y;
 return {x:(point.x-left)*scale,y:(point.y-top)*scale,scale};
}
export async function alignAndenWindows(root='evidence/escenas/cierre-anden'){
 const {chromium}=await import('playwright-core');
 const dir=`${root}/parejas`;mkdirSync(dir,{recursive:true});const summaries={};for(const side of ['original','modular'])summaries[side]=JSON.parse(readFileSync(`${root}/${side}-rafagas/resumen.json`));
 // Different attack patterns and unknown original death-age are deliberately
 // retained in the metadata rather than presented as equal animation phases.
 const pairs=[{label:'impacto-fan',original:65,modular:71},{label:'recuperacion-candidata',original:136,modular:80},{label:'inicio-derrota',original:654,originalAnchor:653,modular:254}];
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,args:['--no-sandbox']});const metadata=[];try{const page=await browser.newPage();for(const pair of pairs)for(const mode of ['original','modular']){const id=pair[mode],record=summaries[mode].frames.find(f=>f.id===id);if(!record)throw Error(`Missing ${mode} frame ${id}`);const s=record.sample,anchor=pair[mode+'Anchor']?summaries[mode].frames.find(f=>f.id===pair[mode+'Anchor']).sample.boss:null;const point=s.boss||s.death?.records?.[0]||anchor,projection=projectWorld(mode,s,point),source=`${root}/${mode}-rafagas/frames/${String(id).padStart(5,'0')}.jpg`;
 const image=readFileSync(source).toString('base64');const result=await page.evaluate(async({image,p})=>{const im=new Image();im.src=`data:image/jpeg;base64,${image}`;await im.decode();const c=document.createElement('canvas');c.width=440;c.height=480;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.drawImage(im,p.x-220*p.scale,p.y-240*p.scale,440*p.scale,480*p.scale,0,0,440,480);return c.toDataURL('image/png').split(',')[1]}, {image,p:projection});const output=`${dir}/${pair.label}-${mode}.png`;writeFileSync(output,Buffer.from(result,'base64'));metadata.push({label:pair.label,mode,source,output,worldAnchor:point,projection,sample:s,warning:pair.label==='recuperacion-candidata'?'burst original versus fan modular; no matched execution timing':pair.label==='inicio-derrota'?'original death age not exposed, position from previous live frame; not synchronized': 'fan warnings similar, flash intensity and orientation not synchronized'});
 }writeFileSync(`${dir}/metadatos.json`,JSON.stringify(metadata,null,2)+'\n')}finally{await browser.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await alignAndenWindows();
