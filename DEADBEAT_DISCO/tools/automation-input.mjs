// Canvas-relative mouse coordinates for real input; this does not write game state.
export function screenPoint(target,camera,canvas){
 const x=canvas.x+(target.x-camera.x)/camera.width*canvas.width;
 const y=canvas.y+(target.y-camera.y)/camera.height*canvas.height;
 return {x:Math.max(canvas.x+1,Math.min(canvas.x+canvas.width-1,x)),y:Math.max(canvas.y+1,Math.min(canvas.y+canvas.height-1,y))};
}
