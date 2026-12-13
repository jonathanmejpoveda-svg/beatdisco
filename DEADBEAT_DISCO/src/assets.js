export class AssetManager {
 constructor(){this.images=new Map();this.errors=[];this.pending=new Set();this.generation=0;this.meta={}}
 async json(url){const response=await fetch(url);if(!response.ok)throw Error(`No se pudo cargar ${url}: ${response.status}`);return response.json()}
 async load(manifest){this.dispose();this.meta=manifest.assets;const generation=this.generation;await Promise.all(Object.entries(manifest.assets).map(([id,asset])=>new Promise(resolve=>{const image=new Image();let settled=false;const finish=ok=>{if(settled)return;settled=true;this.pending.delete(cancel);image.onload=image.onerror=null;if(generation===this.generation){if(ok)this.images.set(id,image);else this.errors.push(`${id}: ${asset.path}`)}resolve()};const cancel=()=>{finish(false);image.src=''};this.pending.add(cancel);image.onload=()=>finish(true);image.onerror=()=>finish(false);image.src=asset.path})));return this}
 get(id){return this.images.get(id)}
 // The app deliberately keeps the cache between encounters. Dispose when the
 // owner is actually finished, not on encounter reset; stale loads cannot win.
 dispose(){this.generation++;for(const cancel of [...this.pending])cancel();this.pending.clear();this.images.clear();this.errors.length=0;this.meta={}}
}
