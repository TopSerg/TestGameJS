 (function () {
    var C = RL.Const = {};
    C.WIDTH = 40; C.HEIGHT = 24; C.TILE = 50;
    C.T_EMPTY='';      // <— важное изменение: без суффикса
    C.T_WALL='W';      // .tileW  -> images/tile-W.png
    C.T_PLAYER='P';    // .tileP  -> images/tile-P.png
    C.T_ENEMY='E';     // .tileE  -> images/tile-E.png
    C.T_POTION='HP';   // .tileHP -> images/tile-HP.png
    C.T_SWORD='SW';    // .tileSW -> images/tile-SW.png
    C.ROOMS_MIN=5; C.ROOMS_MAX=10; C.ROOM_MIN=3; C.ROOM_MAX=8;
    C.VPASS_MIN=3; C.VPASS_MAX=5; C.HPASS_MIN=3; C.HPASS_MAX=5;
    C.ENEMIES=10; C.SWORDS=2; C.POTIONS=10;

    C.TICK_MS = 200; // 6-7 FPS логики; можно 100 для бодрее

 })();
