(function(){
'use strict';
var M = RL.MapGen = {};
var S = RL.State, C = RL.Const, U = RL.Util;

// helper: rnd int [min,max]
function rnd(min, max){ return Math.floor(Math.random()*(max-min+1))+min; }

M.generate = function(state){
    // Инициализация карты: заполним стенами
    var W = C.WIDTH, H = C.HEIGHT;
    //state.grid = [];
    /*for(var y=0;y<H;y++){
        state.grid[y]=[];
        for(var x=0;x<W;x++){
            state.grid[y][x] = { type: C.T_WALL }; // всюду стена
        }
    }*/

    console.log('[DEBUG]', ' walls placed')

    // Параметры генерации (можно менять)
    var roomsCount = rnd(5,10);
    var rooms = [];

    // Функция вырезать прямоугольник пола (включая границы)
    function carveRoom(x,y,w,h){
        for(var yy=y; yy<y+h; yy++){
            for(var xx=x; xx<x+w; xx++){
                if(U.inBounds(xx,yy)){
                    state.grid[yy][xx].type = C.T_EMPTY || 0;
                }
            }
        }
    }

    // Попытки разместить комнаты
    var maxRoomAttempts = roomsCount * 5;
    var minSize = 3, maxSize = 8;
    var attempts = 0;
    while(rooms.length < roomsCount && attempts < maxRoomAttempts){
        attempts++;
        var rw = rnd(minSize, maxSize);
        var rh = rnd(minSize, maxSize);
        var rx = rnd(1, W - rw - 2);
        var ry = rnd(1, H - rh - 2);

        // проверка на пересечение с существующими (с учётом зазора 1)
        var ok = true;
        for(var i=0;i<rooms.length;i++){
            var r = rooms[i];
            if(rx - 1 <= r.x + r.w && rx + rw + 1 >= r.x &&
               ry - 1 <= r.y + r.h && ry + rh + 1 >= r.y){
               ok = false; break;
            }
        }
        if(!ok) continue;
        rooms.push({x:rx,y:ry,w:rw,h:rh});
        carveRoom(rx,ry,rw,rh);
    }

    // Разместим коридоры "на всю карту" как требует ТЗ: несколько вертик/горизонталь
    var horizCnt = rnd(3,5), vertCnt = rnd(3,5);
    for(var i=0;i<horizCnt;i++){
        var ry = rnd(1, H-2);
        for(var x=0;x<W;x++) if(U.inBounds(x,ry)) state.grid[ry][x].type = C.T_EMPTY || 0;
    }
    for(var i=0;i<vertCnt;i++){
        var rx = rnd(1, W-2);
        for(var y=0;y<H;y++) if(U.inBounds(rx,y)) state.grid[y][rx].type = C.T_EMPTY || 0;
    }

    // Можно дополнительно соединять комнаты туннелями (по центрам)
    function center(r){ return {x:Math.floor(r.x + r.w/2), y:Math.floor(r.y + r.h/2)}; }
    for(var i=1;i<rooms.length;i++){
        var a=center(rooms[i-1]), b=center(rooms[i]);
        if(Math.random()<0.5){
            // горизонтальный затем вертикальный туннель
            for(var x=Math.min(a.x,b.x); x<=Math.max(a.x,b.x); x++) state.grid[a.y][x].type = C.T_EMPTY || 0;
            for(var y=Math.min(a.y,b.y); y<=Math.max(a.y,b.y); y++) state.grid[y][b.x].type = C.T_EMPTY || 0;
        } else {
            for(var y=Math.min(a.y,b.y); y<=Math.max(a.y,b.y); y++) state.grid[y][a.x].type = C.T_EMPTY || 0;
            for(var x=Math.min(a.x,b.x); x<=Math.max(a.x,b.x); x++) state.grid[b.y][x].type = C.T_EMPTY || 0;
        }
    }

    // Перенесём в state используемые для рендера (S.setFloor использует S/глобально)
    for(var y=0;y<H;y++){
        for(var x=0;x<W;x++){
            if(state.grid[y][x].type === (C.T_EMPTY || 0)) S.setEmpty(state,x,y);
            else S.setWall(state,x,y);
        }
    }

    // Разместим предметы, игрока и врагов
    M.placeItems(state);
    M.placePlayer(state);
    M.placeEnemies(state, 10);

    // Проверка достижимости — если есть недостижимые зоны, постараемся соединить
    if(!RL.Reach.isFullyReachable(state)){
        // простая попытка: соединить все комнаты центрами через туннели (еще раз)
        for(var i=1;i<rooms.length;i++){
            var a=center(rooms[i-1]), b=center(rooms[i]);
            for(var x=Math.min(a.x,b.x); x<=Math.max(a.x,b.x); x++) { state.grid[a.y][x].type = C.T_EMPTY || 0; S.setEmpty(state,x,a.y); }
            for(var y=Math.min(a.y,b.y); y<=Math.max(a.y,b.y); y++) { state.grid[y][b.x].type = C.T_EMPTY || 0; S.setEmpty(state,b.x,y); }
        }
    }
};

M.placeItems = function(state){
    // Мечи: 2, зелья: 10
    var W = C.WIDTH, H = C.HEIGHT;
    function placeOne(type){
        for(var tries=0; tries<500; tries++){
            var x = Math.floor(Math.random()*W), y = Math.floor(Math.random()*H);
            if(!U.inBounds(x,y)) continue;
            if(state.grid[y][x].type === (C.T_EMPTY || 0) && !S.isOccupied(state,x,y)){
                S.placeItem(state,x,y,type);
                return true;
            }
        }
        return false;
    }
    placeOne(C.T_SWORD || 1001);
    placeOne(C.T_SWORD || 1001);
    for(var i=0;i<10;i++) placeOne(C.T_POTION || 1002);
};

M.placePlayer = function(state){
    var W = C.WIDTH, H = C.HEIGHT;
    for(var tries=0; tries<1000; tries++){
        var x = Math.floor(Math.random()*W), y = Math.floor(Math.random()*H);
        if(!U.inBounds(x,y)) continue;
        if(state.grid[y][x].type === (C.T_EMPTY || 0) && !S.isOccupied(state,x,y)){
            state.player.x = x; state.player.y = y;
            S.placeEntity(state, x, y, C.T_PLAYER);
            return;
        }
    }
    console.log('[DEBUG]', cx, cy)
    // fallback — центр
    var cx = Math.floor(W/2), cy = Math.floor(H/2);
    state.player.x = cx; state.player.y = cy;
    S.placeEntity(state, cx, cy, C.T_PLAYER);
};

M.placeEnemies = function(state, count){
  var W = C.WIDTH, H = C.HEIGHT;
  var placed = 0;
  for (var tries=0; tries<10000 && placed < count; tries++){
    var x = Math.floor(Math.random()*W), y = Math.floor(Math.random()*H);
    if (!U.inBounds(x,y)) continue;
    if (state.grid[y][x].type === (C.T_EMPTY || 0) && !S.isOccupied(state,x,y)){
      // Статы врагов — достаточно, чтобы НИ ОДИН удар не был ваншотом
      // при создании врага
        var enemy = {
        x, y,
        hp: 30, maxHp: 30, atk: 6, showHp: false,
        aiPhase: Math.random()<0.5 ? 'chase' : 'wander', // текущая фаза
        aiTimer: (Math.random()<0.5 ? 2 : 3)            // сколько тиков ещё длится фаза
        };
      state.enemies.push(enemy);
      S.placeEntity(state, x, y, C.T_ENEMY);
      placed++;
    }
  }
};

})();
