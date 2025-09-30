(function(){
'use strict';
var K = RL.Combat = {};

// Глобальное правило: нельзя убить с первого удара.
// Если цель на полном ХП и входящий урон >= текущего ХП, оставляем ей 1 HP.
function applyDamageNoOneshot(target, dmg){
  if (target.hp <= 0) return 0;
  var before = target.hp;
  if (before === target.maxHp && dmg >= before){
    target.hp = 1; // защита от ваншота
  } else {
    target.hp = Math.max(0, target.hp - dmg);
  }
  return before - target.hp; // фактически нанесённый урон
}

// Удар игрока по всем 8 соседям
K.playerAttack = function(state){
  RL.State.ensurePlayerFlags(state);
  var C = RL.Const;
  var px = state.player.x, py = state.player.y;
  var dmg = Math.max(1, state.player.atk + (state.player.atkBonus||0));
  var dirs = [
    [-1,-1],[0,-1],[1,-1],
    [-1, 0],       [1, 0],
    [-1, 1],[0, 1],[1, 1]
  ];

  var hits = 0;
  for (var i=0;i<dirs.length;i++){
    var nx = px + dirs[i][0], ny = py + dirs[i][1];
    if (!RL.Util.inBounds(nx, ny)) continue;
    var cell = RL.State.cell(state, nx, ny);
    if (!cell || cell.ent !== C.T_ENEMY) continue;

    var enemy = RL.State.findEnemyAt(state, nx, ny);
    if (!enemy) continue;

    var dealt = applyDamageNoOneshot(enemy, dmg);
    if (dealt > 0){
      enemy.showHp = true; // показать шкалу после первого урона
      hits++;
      if (enemy.hp <= 0){
        // смерть врага: чистим и удаляем из списка
        RL.State.clearEntity(state, nx, ny);
        for (var j = state.enemies.length-1; j>=0; j--){
          if (state.enemies[j] === enemy){ state.enemies.splice(j,1); break; }
        }
      }
    }
  }

  state.turn++;
  if (RL.debug) console.log('[Combat] player hit', hits, 'targets, turn', state.turn);
  return hits;
};

// Атака врага по игроку (если сосед)
K.enemyAttack = function(state, enemy){
  if (!enemy) return false;
  var dx = Math.abs(enemy.x - state.player.x);
  var dy = Math.abs(enemy.y - state.player.y);
  if (dx <= 1 && dy <= 1 && (dx+dy) > 0){
    RL.State.ensurePlayerFlags(state);
    var dealt = applyDamageNoOneshot(state.player, Math.max(1, enemy.atk||5));
    if (dealt > 0){
      state.player.showHp = true; // показать шкалу у игрока
      if (RL.debug) console.log('[Combat] enemy hit player for', dealt, 'HP');
    }
    state.turn++;
    return dealt > 0;
  }
  return false;
};

// (опционально можно реализовать подбор и бафы тут)
K.tryPickup = function(state){
  var C = RL.Const, S = RL.State;
  var cell = S.cell(state, state.player.x, state.player.y);
  if (!cell || !cell.item) return false;

  var item = cell.item;
  // Удаляем предмет с клетки
  S.pickItem(state, state.player.x, state.player.y);

  if (item === C.T_POTION){
    // Лечение до полного здоровья + скрыть шкалу при полном хп
    state.player.hp = state.player.maxHp;
    state.player.showHp = false;
    if (RL.debug) console.log('[Pickup] potion: hp restored to max');
  } else if (item === C.T_SWORD){
    // Увеличение урона (стакается)
    state.player.atkBonus = (state.player.atkBonus || 0) + 5;
    if (RL.debug) console.log('[Pickup] sword: atkBonus now', state.player.atkBonus);
  }
  return true;
};

})();
