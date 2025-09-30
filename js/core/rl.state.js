(function(){
'use strict';
var C = RL.Const;
var S = RL.State = {};


S.create = function(){
    var grid = [];
    for(var y=0;y<C.HEIGHT;y++){
        var row = [];
        for(var x=0;x<C.WIDTH;x++) row.push({ t:C.T_WALL, item:null, ent:null });
        grid.push(row);
    }
    return {
        grid: grid,
        player: { x:0, y:0, hp:100, maxHp:100, atk:10, atkBonus:0, showHp:false },
        enemies: [],
        turn: 0,
        inputQueue: [],
        tick: 0,
        lastEnqueued: Object.create(null)
    };
};


S.cell = function(state,x,y){ if(!RL.Util.inBounds(x,y)) return null; return state.grid[y][x]; };
S.setEmpty = function(state,x,y){ var c=S.cell(state,x,y); if(c) c.t=C.T_EMPTY; };
S.setWall = function(state,x,y){ var c=S.cell(state,x,y); if(c) c.t=C.T_WALL; };
S.placeEntity = function(state,x,y,ent){ var c=S.cell(state,x,y); if(c && !c.ent) c.ent=ent; };
S.clearEntity = function(state,x,y){ var c=S.cell(state,x,y); if(c) c.ent=null; };

// === rl.state.js ===
// ...выше уже есть S.cell, S.setFloor, S.setWall, S.placeEntity, S.clearEntity

// Клетка занята чем-то (юнитом или предметом)
S.isOccupied = function(state, x, y){
  var c = S.cell(state, x, y);
  return !!(c && (c.ent || c.item));
};

// Стенка?
S.isWall = function(state, x, y){
  var c = S.cell(state, x, y);
  return !c || c.t === C.T_WALL;
};

// По ней можно ходить (пол и нет юнита)
S.isWalkable = function(state, x, y){
  var c = S.cell(state, x, y);
  return !!(c && c.t === C.T_EMPTY && !c.ent);
};

// Положить предмет (например, меч/зелье)
S.placeItem = function(state, x, y, item){
  var c = S.cell(state, x, y);
  if (c && c.t === C.T_EMPTY && !c.item && !c.ent) {
    c.item = item; 
    return true;
  }
  return false;
};

// Забрать предмет (если нужен)
S.pickItem = function(state, x, y){
  var c = S.cell(state, x, y);
  if (c && c.item){ var it = c.item; c.item = null; return it; }
  return null;
};

// === Player movement ===
S.movePlayer = function(state, dx, dy){
  var nx = state.player.x + dx;
  var ny = state.player.y + dy;

  // границы и проходимость
  if (!RL.Util.inBounds(nx, ny)) return false;
  if (!S.isWalkable(state, nx, ny)) return false;

  // сдвигаем сущность "игрок"
  S.clearEntity(state, state.player.x, state.player.y);
  state.player.x = nx; 
  state.player.y = ny;
  S.placeEntity(state, nx, ny, RL.Const.T_PLAYER);

  // подбираем предмет, если есть (стаб — реализуешь позже в rl.combat.js)
  if (RL.Combat && typeof RL.Combat.tryPickup === 'function'){
    RL.Combat.tryPickup(state);
  }

  state.turn++;
  if (RL.Combat && typeof RL.Combat.tryPickup === 'function'){
    RL.Combat.tryPickup(state);
  }

  return true;
};

// Показ шкалы ХП у игрока после первого попадания
// (если поля нет — создадим значение по умолчанию)
S.ensurePlayerFlags = function(state){
  if (typeof state.player.showHp === 'undefined') state.player.showHp = false;
};

// Найти врага по координатам
S.findEnemyAt = function(state, x, y){
  if (!state.enemies || !state.enemies.length) return null;
  for (var i = 0; i < state.enemies.length; i++){
    var e = state.enemies[i];
    if (e && e.x === x && e.y === y) return e;
  }
  return null;
};

S.applyAction = function(state, act){
  if (!act || !act.type) return false;
  if (act.type === 'move'){
    return RL.State.movePlayer(state, act.dx|0, act.dy|0);
  }
  if (act.type === 'attack'){
    if (RL.Combat && typeof RL.Combat.playerAttack === 'function'){
      RL.Combat.playerAttack(state);
      return true;
    }
  }
  return false;
};


})();