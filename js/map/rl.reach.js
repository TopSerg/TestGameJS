(function(){
'use strict';
var R = RL.Reach = {};
// Простая flood-fill из позиции игрока: возвращает true если все полы достижимы
R.isFullyReachable = function(state){
    var W = RL.Const.WIDTH, H = RL.Const.HEIGHT;
    var start = {x: state.player.x, y: state.player.y};
    if(!start || !RL.Util.inBounds(start.x, start.y)) return false;

    var seen = new Array(H);
    for(var y=0;y<H;y++){ seen[y]=new Array(W); for(var x=0;x<W;x++) seen[y][x]=false; }

    var q = [start];
    seen[start.y][start.x]=true;
    var idx=0;
    while(idx<q.length){
        var p = q[idx++], nx, ny;
        var dirs = [[1,0],[-1,0],[0,1],[0,-1]];
        for(var i=0;i<4;i++){
            nx = p.x + dirs[i][0]; ny = p.y + dirs[i][1];
            if(!RL.Util.inBounds(nx,ny)) continue;
            if(seen[ny][nx]) continue;
            // считаем проходимой ту tile, которую у вас обозначают как floor (S/MapGen выше)
            if(state.grid[ny] && state.grid[ny][nx] && state.grid[ny][nx].type === (RL.Const.T_FLOOR || 0)){
                seen[ny][nx]=true;
                q.push({x:nx,y:ny});
            }
        }
    }

    // Проверим, есть ли хоть одна клетка пола, до которой не добрались
    for(var y=0;y<H;y++){
        for(var x=0;x<W;x++){
            if(state.grid[y][x] && state.grid[y][x].type === (RL.Const.T_FLOOR || 0) && !seen[y][x]){
                return false;
            }
        }
    }
    return true;
};
})();
