(function(){
'use strict';
var I = RL.Input = {};
I.bind = function(state){
  function enqueueOnce(key, action){
    if (RL.Game && RL.Game.isOver) return;           // не принимаем ввод в Game Over
    if (state.lastEnqueued[key] === state.tick) return;
    state.inputQueue.push(action);
    state.lastEnqueued[key] = state.tick;
  }

  $(document).on('keydown', function(e){
    if (RL.Game && RL.Game.isOver) return;

    var code = e.which || e.keyCode, dx=0, dy=0;
    if (code===87) dy=-1; else if (code===83) dy=+1;
    else if (code===65) dx=-1; else if (code===68) dx=+1;

    if (dx||dy){ e.preventDefault(); enqueueOnce('move:'+dx+','+dy, {type:'move',dx,dy}); return; }
    if (code===32){ e.preventDefault(); enqueueOnce('attack', {type:'attack'}); return; }
  });
};
})();
