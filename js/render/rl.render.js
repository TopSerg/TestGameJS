(function(){
'use strict';
var R = RL.Render = {};
var C = RL.Const;

R.render = function(state, $field){
  var html = '';

  for (var y = 0; y < C.HEIGHT; y++){
    for (var x = 0; x < C.WIDTH; x++){
      var cell = state.grid[y][x];

      // Терраин
      if (cell.t === C.T_EMPTY){
        html += '<div class="tile tile"'
             +  ' style="left:'+(x*C.TILE)+'px; top:'+(y*C.TILE)+'px;"></div>';
      } else if (cell.t === C.T_WALL){
        html += '<div class="tile tileW"'
             +  ' style="left:'+(x*C.TILE)+'px; top:'+(y*C.TILE)+'px;"></div>';
      }

      // Предмет (если у вас есть item: C.T_POTION | C.T_SWORD)
      if (cell.item === C.T_POTION){
        html += '<div class="tile tileHP"'
             +  ' style="left:'+(x*C.TILE)+'px; top:'+(y*C.TILE)+'px;"></div>';
      } else if (cell.item === C.T_SWORD){
        html += '<div class="tile tileSW"'
             +  ' style="left:'+(x*C.TILE)+'px; top:'+(y*C.TILE)+'px;"></div>';
      }

      // Сущности
      if (cell.ent===C.T_PLAYER){
        var show = (state.player.showHp===true && state.player.hp < state.player.maxHp);
        var pct = Math.round((state.player.hp/state.player.maxHp)*100);
        html += '<div class="tile tileP" style="left:'+(x*C.TILE)+'px; top:'+(y*C.TILE)+'px;">'
            +  (show ? '<div class="health" style="width:'+pct+'%;"></div>' : '')
            +  '</div>';
      } else if (cell.ent===C.T_ENEMY){
        var e = RL.State.findEnemyAt(state, x, y);
        var showE = e && e.showHp===true && e.hp < e.maxHp;
        var pctE = e ? Math.round((e.hp/e.maxHp)*100) : 100;
        html += '<div class="tile tileE" style="left:'+(x*C.TILE)+'px; top:'+(y*C.TILE)+'px;">'
            +  (showE ? '<div class="health" style="width:'+pctE+'%;"></div>' : '')
            +  '</div>';
        }

    }
  }

  $field.empty().append(html);

};

})();