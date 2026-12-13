import {CampaignMusic} from './campaign-music.js';
import {createCoverMusic} from './cover-audio.js';
// Tone parameters and event associations from wd/di/hi/pi in dd-engine-v88.
export const SHOT_TONES=Object.freeze({shotgun:[100,.15,'sawtooth',.055],rail:[1180,.12,'square',.05],energy:[760,.1,'sine',.04],flame:[95,.04,'sawtooth',.018],heavy:[145,.07,'square',.035],ballistic:[660,.045,'square',.025]});
// Source Ai() (boss entry) and Mi() (non-final phase / sweep). These are
// only the discrete SFX; xi's music sting and sidechain are not yet ported.
export const BOSS_TONES=Object.freeze({bossIn:[[150,.55,'sawtooth',.12,0],[96,.8,'square',.1,.14]],bossPhase:[[660,.09,'square',.08,0],[990,.12,'square',.06,.04]],gapOn:[[150,.35,'sawtooth',.07,0],[92,.5,'sine',.05,.05]],gapOut:[[330,.16,'triangle',.045,0]]});
export class AudioManager{
 constructor({AudioContextClass=globalThis.AudioContext||globalThis.webkitAudioContext,coverFactory=createCoverMusic,volume=.8}={}){this.AudioContextClass=AudioContextClass;this.volume=Math.max(0,Math.min(1,volume));this.enabled=false;this.paused=false;this.context=null;this.gain=null;this.music=null;this.pendingMusicEvents=[];this.cover=coverFactory({vol:this.volume,muted:false,ui:true});this.events=0}
 enable(){if(!this.AudioContextClass)return false;try{if(!this.context){this.context=new this.AudioContextClass();this.gain=this.context.createGain();this.gain.gain.value=.29*this.volume;this.gain.connect(this.context.destination)}this.enabled=true;if(this.paused)this.context.suspend?.();else this.context.resume?.();return true}catch{return false}}
 disable(){this.enabled=false;this.stopMusic();this.cover.stop(0);this.context?.suspend?.()}
 setVolume(value){if(!Number.isFinite(value))return;this.volume=Math.max(0,Math.min(1,value));this.cover.setVol(this.volume);if(this.gain)this.gain.gain.value=.29*this.volume}
 pause(){this.paused=true;this.music?.pause();if(this.enabled)this.context?.suspend?.()}
 resume(){this.paused=false;if(this.enabled){this.context?.resume?.();this.music?.start()}}
 stopMusic(){if(this.music){this.music.stop();this.music=null}this.pendingMusicEvents.length=0}
 syncGame(game,active,dt){if(!this.enabled||this.paused||!this.context||!active){if(!active)this.stopMusic();return}if(!this.music)this.music=new CampaignMusic(this.context,this.gain);this.music.update(game,dt);for(const event of this.pendingMusicEvents)this.music.cue(event);this.pendingMusicEvents.length=0;this.music.start()}
 menu(){this.stopMusic();this.resume();if(this.enabled)this.cover.start()}
 startGame(){this.stopMusic();this.resume();if(this.enabled){this.cover.ui('start');this.cover.stop(.2)}}
 play(event,weapon){if(!this.enabled||this.paused||!this.context)return false;const args=event==='shot'?(SHOT_TONES[weapon]||SHOT_TONES.ballistic):event==='purchase'?[880,.1,'triangle',.07]:event==='hurt'?[110,.22,'square',.16]:null;const tones=BOSS_TONES[event]||(args?[args]:null);if(!tones)return false;try{for(const [freq,duration,type,level,delay=0] of tones){const now=this.context.currentTime+delay,osc=this.context.createOscillator(),gain=this.context.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,now);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(level,now+.01);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);gain.connect(this.gain);osc.start(now);osc.stop(now+duration+.02)}if(event==='bossIn'||event==='bossPhase'){if(this.music)this.music.cue(event);else if(this.pendingMusicEvents.length<4)this.pendingMusicEvents.push(event)}this.events++;return true}catch{return false}}
}
