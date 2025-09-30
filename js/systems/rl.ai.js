(function(){
'use strict';
var A = RL.AI = {};

// --- вспомогалки ---
// можно ли наступить на клетку (учитываем стены и занятость сущностями)
function canStep(state, x, y){
  if (!RL.Util.inBounds(x,y)) return false;
  if (!RL.State.isWalkable(state, x, y)) return false;
  var c = RL.State.cell(state, x, y);
  // запрещаем шаг на врага/игрока (если рядом хотим ударить — это делает combat)
  if (c && c.ent && c.ent !== RL.Const.T_EMPTY && c.ent !== 0) return false;
  return true;
}

// один шаг по кратчайшему пути к (tx,ty); возвращает [nx,ny] или null
function bfsNextStep(state, sx, sy, tx, ty){
  if (sx===tx && sy===ty) return null;

  var W = RL.Const.WIDTH, H = RL.Const.HEIGHT;
  var q = [], head = 0;
  var seen = new Array(H);
  for (var i=0;i<H;i++){ seen[i] = new Array(W).fill(false); }

  // храним предка, чтобы восстановить путь
  var parent = new Array(H);
  for (var j=0;j<H;j++){ parent[j] = new Array(W).fill(null); }

  q.push([sx,sy]);
  seen[sy][sx] = true;

  var dirs = [[1,0],[-1,0],[0,1],[0,-1]]; // 4-направления — надёжнее для сетки

  while (head < q.length){
    var cur = q[head++], x = cur[0], y = cur[1];
    for (var d=0; d<dirs.length; d++){
      var nx = x + dirs[d][0], ny = y + dirs[d][1];
      if (nx===tx && ny===ty){
        parent[ny][nx] = [x,y];
        // восстановим первый шаг
        var px = nx, py = ny;
        while (true){
          var p = parent[py][px];
          if (!p) break; // старт
          if (p[0]===sx && p[1]===sy) return [px,py];
          px = p[0]; py = p[1];
        }
      }
      if (!RL.Util.inBounds(nx,ny) || seen[ny][nx]) continue;

      // в BFS можно проходить через пустые клетки/предметы, но не через стены/юнитов
      var cell = RL.State.cell(state, nx, ny);
      if (!cell) continue;
      if (cell.t === RL.Const.T_WALL) continue;
      if (cell.ent && !(nx===tx && ny===ty)) continue; // занято (кроме целевой ячейки)

      seen[ny][nx] = true;
      parent[ny][nx] = [x,y];
      q.push([nx,ny]);
    }
  }
  return null; // пути нет
}

function tryRandomStep(state, e){
  var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  for (var k=0;k<4;k++){
    var d = dirs[(Math.random()*dirs.length)|0];
    var nx = e.x + d[0], ny = e.y + d[1];
    if (canStep(state, nx, ny)){
      RL.State.clearEntity(state, e.x, e.y);
      e.x = nx; e.y = ny;
      RL.State.placeEntity(state, nx, ny, RL.Const.T_ENEMY);
      return true;
    }
  }
  return false;
}

// --- основной ход ИИ ---
A.enemiesTurn = function(state){
  if (!state.enemies || !state.enemies.length) return;

  var px = state.player.x, py = state.player.y;

  for (var i=0;i<state.enemies.length;i++){
    var e = state.enemies[i]; if (!e || e.hp<=0) continue;

    // если уже вблизи — бьём (атака обрабатывается в combat)
    var dx = Math.abs(e.x - px), dy = Math.abs(e.y - py);
    if (dx <= 1 && dy <= 1 && (dx+dy) > 0){
      if (RL.Combat && typeof RL.Combat.enemyAttack === 'function'){
        RL.Combat.enemyAttack(state, e);
      }
      continue;
    }

    // обновляем фазу (когда таймер вышел — переключаем)
    if (typeof e.aiPhase !== 'string') e.aiPhase = 'wander';
    if (typeof e.aiTimer !== 'number') e.aiTimer = 2;

    e.aiTimer -= 1;
    if (e.aiTimer <= 0){
      if (e.aiPhase === 'chase'){
        e.aiPhase = 'wander';
        e.aiTimer = 3 + ((Math.random()*2)|0); // 3–4 тика бродим
      } else {
        e.aiPhase = 'chase';
        e.aiTimer = 2 + ((Math.random()*2)|0); // 2–3 тика преследуем
      }
    }

    // поведение по фазе
    if (e.aiPhase === 'chase'){
      // шаг к игроку с обходом стен
      var step = bfsNextStep(state, e.x, e.y, px, py);
      if (step){
        var nx = step[0], ny = step[1];
        // на случай гонки с другими врагами — проверим можно ли ступить
        if (canStep(state, nx, ny)){
          RL.State.clearEntity(state, e.x, e.y);
          e.x = nx; e.y = ny;
          RL.State.placeEntity(state, nx, ny, RL.Const.T_ENEMY);
        }
      } else {
        // пути нет — попробуем случайный шаг
        tryRandomStep(state, e);
      }
    } else {
      // бродим случайно
      tryRandomStep(state, e);
    }
  }
};

})();
