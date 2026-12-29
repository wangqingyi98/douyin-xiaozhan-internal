import {showHome,homeAction} from '../core/home.js';
export function createScene(app){
 return {
  mount(){app.sfx.ambience(false)},
  unmount(){app.sfx.show(false);app.sfx.show(true)},
  render(g){showHome(app,g,true)},
  update(){return false},
  action(id,n){
    if(id==='join'){app.sfx.play('choose');return 'detail'}
    homeAction(app,id,n);
  }
 };
}
