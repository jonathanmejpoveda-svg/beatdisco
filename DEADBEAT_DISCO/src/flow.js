// UI lifecycle only; gameplay remains in GameState/CampaignState.
export class GameFlow {
 constructor(){this.state='menu'}
 start(){if(this.state!=='menu')return false;this.state='playing';return true}
 pause(){if(this.state!=='playing')return false;this.state='paused';return true}
 resume(){if(this.state!=='paused')return false;this.state='playing';return true}
 menu(){if(this.state!=='paused')return false;this.state='menu';return true}
 get playing(){return this.state==='playing'}
}
