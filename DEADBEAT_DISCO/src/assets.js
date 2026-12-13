export class AssetManager {
 constructor(){this.images=new Map();this.errors=[]}
 async json(url){const response=await fetch(url);if(!response.ok)throw Error(`No se pudo cargar ${url}: ${response.status}`);return response.json()}
 async load(manifest){this.meta=manifest.assets;await Promise.all(Object.entries(manifest.assets).map(([id,asset])=>new Promise(resolve=>{const image=new Image();image.onload=()=>{this.images.set(id,image);resolve()};image.onerror=()=>{this.errors.push(`${id}: ${asset.path}`);resolve()};image.src=asset.path})));return this}
 get(id){return this.images.get(id)}
}
