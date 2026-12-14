// The only function of this gallery is to inspect source images. It neither
// assigns an outfit to the player nor reads/writes a save or progression.
export const OUTFITS=Object.freeze([
 {id:'original',name:'Original',description:'Cuero oscuro, camiseta clara y cadena; el diseño de muestra y algunas poses difieren.'},
 {id:'apocalypse',name:'Apocalypse',description:'Armadura oscura, púas y grietas incandescentes.'},
 {id:'fightclub',name:'Fight Club',description:'Vendajes, pantalón corto y tatuajes expuestos.'},
 {id:'gunslinger',name:'Gunslinger',description:'Abrigo, cartuchera y detalles de pistolero.'},
 {id:'kitchenriot',name:'Kitchen Riot',description:'Chaqueta de cocina, delantal y botas.'},
 {id:'rapture',name:'Rapture',description:'Camisa, chaleco, pantalón azul y tirantes.'},
 {id:'shadow',name:'Shadow',description:'Capucha, abrigo largo y correas oscuras.'},
 {id:'streetart',name:'Street Art',description:'Ropa oscura con pintura, herramientas y acentos neón.'}
]);
export const POSES=Object.freeze([{id:'showcase',name:'Ficha'},{id:'idle',name:'Reposo'},{id:'walk_a',name:'Paso'},{id:'aim',name:'Apuntar'},{id:'roll',name:'Esquiva'},{id:'hurt',name:'Daño'},{id:'death',name:'Muerte'}]);
export function mountWardrobe({panel,menu,opener,close}){
 const outfits=panel.querySelector('#wardrobe-outfits'),poses=panel.querySelector('#wardrobe-poses'),image=panel.querySelector('#wardrobe-image'),name=panel.querySelector('#wardrobe-name'),description=panel.querySelector('#wardrobe-description'),status=panel.querySelector('#wardrobe-status');let selected=OUTFITS[0],pose=POSES[0];
 const outfitButtons=new Map(),poseButtons=new Map();
 function update(){name.textContent=selected.name;description.textContent=selected.description;image.alt=`${selected.name}: imagen original ${pose.name.toLowerCase()}`;image.src=`assets/extracted/outfits/${selected.id}/${pose.id}.webp`;status.textContent='Vista previa: sin equipar.';for(const [id,button] of outfitButtons)button.setAttribute('aria-pressed',String(id===selected.id));for(const [id,button] of poseButtons)button.setAttribute('aria-pressed',String(id===pose.id))}
 image.addEventListener('error',()=>{status.textContent='No se pudo cargar esta imagen original.'});
 for(const item of OUTFITS){const button=document.createElement('button');button.type='button';button.textContent=item.name;button.addEventListener('click',()=>{selected=item;update()});outfits.append(button);outfitButtons.set(item.id,button)}
 for(const item of POSES){const button=document.createElement('button');button.type='button';button.textContent=item.name;button.addEventListener('click',()=>{pose=item;update()});poses.append(button);poseButtons.set(item.id,button)}
 function open(){if(!panel.hidden)return;menu.hidden=true;panel.hidden=false;update();close.focus()}
 function hide(){if(panel.hidden)return false;panel.hidden=true;menu.hidden=false;opener.focus();return true}
 opener.addEventListener('click',open);close.addEventListener('click',hide);panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();hide()}else if(event.key==='Tab'){const items=[...panel.querySelectorAll('button:not(:disabled)')];const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}});
 return {isOpen:()=>!panel.hidden,close:hide};
}
