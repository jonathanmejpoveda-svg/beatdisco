import {createCoverMusic} from './cover-audio.js';
// Tone parameters and event associations from wd/di/hi/pi in dd-engine-v88.
export const SHOT_TONES=Object.freeze({shotgun:[100,.15,'sawtooth',.055],rail:[1180,.12,'square',.05],energy:[760,.1,'sine',.04],flame:[95,.04,'sawtooth',.018],heavy:[145,.07,'square',.035],ballistic:[660,.045,'square',.025]});
export class AudioManager{
 constructor({AudioContextClass=globalThis.AudioContext||globalThis.webkitAudioContext,coverFactory=createCoverMusic,volume=.8}={}){this.AudioContextClass=AudioContextClass;this.volume=Math.max(0,Math.min(1,volume));this.enabled=false;this.context=null;this.gain=null;this.cover=coverFactory({vol:this.volume,muted:false,ui:true});this.events=0}
 enable(){if(!this.AudioContextClass)return false;try{if(!this.context){this.context=new this.AudioContextClass();this.gain=this.context.createGain();this.gain.gain.value=.29*this.volume;this.gain.connect(this.context.destination)}this.enabled=true;this.context.resume?.();return true}catch{return false}}
 disable(){this.enabled=false;this.cover.stop(0);this.context?.suspend?.()}
 setVolume(value){if(!Number.isFinite(value))return;this.volume=Math.max(0,Math.min(1,value));this.cover.setVol(this.volume);if(this.gain)this.gain.gain.value=.29*this.volume}
 menu(){if(this.enabled)this.cover.start()}
 startGame(){if(this.enabled){this.cover.ui('start');this.cover.stop(.2)}}
 play(event,weapon){if(!this.enabled||!this.context)return false;const args=event==='shot'?(SHOT_TONES[weapon]||SHOT_TONES.ballistic):event==='purchase'?[880,.1,'triangle',.07]:event==='hurt'?[110,.22,'square',.16]:null;if(!args)return false;try{const [freq,duration,type,level]=args,now=this.context.currentTime,osc=this.context.createOscillator(),gain=this.context.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,now);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(level,now+.01);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);gain.connect(this.gain);osc.start(now);osc.stop(now+duration+.02);this.events++;return true}catch{return false}}
}
