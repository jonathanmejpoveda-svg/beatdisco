// Optional visual-only idle preview. No game state, collision or timing changes.
const CONFIG_URL='assets/production/classic/idle.json';
export async function loadExperimentalIdle({fetcher=fetch,ImageClass=Image}={}){
 const response=await fetcher(CONFIG_URL);if(!response.ok)throw Error('No se pudo cargar la configuración de reposo');
 const config=await response.json();
 if(config.version!==1||config.sheet!=='assets/production/classic/idle.png'||config.cellWidth!==256||config.cellHeight!==352||config.frames!==8||!Number.isFinite(config.fps)||config.fps<=0||!Array.isArray(config.pivot)||config.pivot.length!==2||!config.pivot.every(Number.isFinite)||!Number.isFinite(config.figureHeight)||config.figureHeight<=0)throw Error('Configuración de reposo inválida');
 const image=new ImageClass();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('No se pudo cargar el spritesheet de reposo'));image.src=config.sheet});
 if(image.naturalWidth!==config.cellWidth*config.frames||image.naturalHeight!==config.cellHeight)throw Error('Dimensiones de spritesheet incorrectas');
 return {image,config};
}
export function drawExperimentalIdle(ctx,resource,x,y,figureHeight,time,reduced=false){
 if(!resource)return false;const {image,config:c}=resource;
 const frame=reduced?0:Math.floor(Math.max(0,time||0)*c.fps)%c.frames,scale=figureHeight/c.figureHeight;
 ctx.drawImage(image,frame*c.cellWidth,0,c.cellWidth,c.cellHeight,x-c.pivot[0]*scale,y-c.pivot[1]*scale,c.cellWidth*scale,c.cellHeight*scale);
 return true;
}
