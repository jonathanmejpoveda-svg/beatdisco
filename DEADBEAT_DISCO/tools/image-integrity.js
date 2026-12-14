// Structural and compressed-stream checks; a separate Chromium audit decodes pixels.
import {createHash} from 'node:crypto';
import {inflateSync} from 'node:zlib';
const PNG=Buffer.from([137,80,78,71,13,10,26,10]);
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
export function validateImage(bytes,declared){
 if(!Buffer.isBuffer(bytes)||!bytes.length)throw Error('Imagen vacía');
 let type;if(bytes.subarray(0,8).equals(PNG))type='png';else if(bytes.length>=12&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')type='webp';else if(bytes.length>=4&&bytes[0]===255&&bytes[1]===216)type='jpeg';else throw Error('Formato de imagen desconocido');
 if(type!==declared)throw Error(`Formato real ${type} no coincide con ${declared}`);
 if(type==='png'){
  let at=8,ihdr=false,iend=false;const data=[];while(at<bytes.length){if(at+12>bytes.length)throw Error('PNG fragmento truncado');const n=bytes.readUInt32BE(at),end=at+12+n;if(end>bytes.length)throw Error('PNG fragmento truncado');const tag=bytes.toString('ascii',at+4,at+8);if(crc32(bytes.subarray(at+4,at+8+n))!==bytes.readUInt32BE(at+8+n))throw Error(`PNG CRC incorrecto ${tag}`);if(!ihdr){if(tag!=='IHDR'||n!==13||!bytes.readUInt32BE(at+8)||!bytes.readUInt32BE(at+12))throw Error('PNG IHDR inválido');ihdr=true}if(tag==='IDAT')data.push(bytes.subarray(at+8,at+8+n));if(tag==='IEND'){if(n||end!==bytes.length)throw Error('PNG IEND inválido');iend=true;break}at=end}if(!iend||!data.length)throw Error('PNG incompleto');let raw;try{raw=inflateSync(Buffer.concat(data),{maxOutputLength:268435456})}catch{throw Error('PNG flujo comprimido inválido')}if(!raw.length)throw Error('PNG sin píxeles');
 }else if(type==='webp'){
  if(bytes.readUInt32LE(4)+8!==bytes.length)throw Error('WebP truncado o inválido');let at=12,payload=false;while(at<bytes.length){if(at+8>bytes.length)throw Error('WebP fragmento truncado');const tag=bytes.toString('ascii',at,at+4),n=bytes.readUInt32LE(at+4),end=at+8+n+(n&1);if(end>bytes.length)throw Error('WebP fragmento truncado');if(['VP8 ','VP8L','ANMF'].includes(tag)&&n>0)payload=true;at=end}if(at!==bytes.length||!payload)throw Error('WebP sin datos de imagen');
 }else if(bytes.at(-2)!==255||bytes.at(-1)!==217)throw Error('JPEG truncado o inválido');
 return {type,bytes,sha256:createHash('sha256').update(bytes).digest('hex')};
}
export function decodeImageUri(uri){const m=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(uri);if(!m)throw Error('URI de imagen inválido');const bytes=Buffer.from(m[2],'base64');if(bytes.toString('base64')!==m[2])throw Error('Base64 truncado o incorrecto');return validateImage(bytes,m[1])}
export function parseIndexedImages(source,{expected=641}={}){
 const images=new Map(),assignment=/window\.__DD_IMAGES_R1\[(\d+)\]\s*=\s*\[([\s\S]*?)\]\.join\(\s*(['"])\3\s*\)/g;
 for(const m of source.matchAll(assignment)){if(!/^\s*"[^"\r\n]*"\s*(?:,\s*"[^"\r\n]*"\s*)*$/.test(m[2]))throw Error(`Asignación de imagen ${m[1]} no admitida`);const chunks=[...m[2].matchAll(/"([^"\r\n]*)"/g)].map(x=>x[1]),index=Number(m[1]);if(images.has(index))throw Error(`Índice de imagen duplicado ${index}`);const uri=chunks.join('');if(!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(uri))throw Error(`URI inválido en imagen ${index}`);images.set(index,{uri,chunks:chunks.length,offset:m.index,length:m[0].length})}
 if(expected!==undefined){if(images.size!==expected)throw Error(`Índices esperados ${expected}, encontrados ${images.size}`);for(let i=0;i<expected;i++)if(!images.has(i))throw Error(`Índice ausente ${i}`)}return images;
}
