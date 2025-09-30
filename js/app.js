(function(){
'use strict';
var App = RL.Game = {};
var C = RL.Const;

App.init = function(){
  var $field = $('.field');
  if (!$field.length){ console.error('[RL] .field not found'); return; }

  var state = RL.State.create();
  RL.MapGen.generate(state);
  RL.Input.bind(state);
  RL.Render.render(state, $field);

  App.$field = $field;
  App.state = state;
  App.isOver = false;
  App._timer = null;

  App.startLoop();
};

// ====== GAME LOOP ======
App.startLoop = function(){
  if (App._timer) clearInterval(App._timer);
  var dt = RL.Const.TICK_MS || 150;
  App._timer = setInterval(App.tick, dt);
};
App.stopLoop = function(){
  if (App._timer){ clearInterval(App._timer); App._timer = null; }
};

App.tick = function(){
  if (App.isOver) return; // на всякий случай

  var state = App.state;
  state.tick = (state.tick|0) + 1;

  // 1) действие игрока
  if (state.inputQueue && state.inputQueue.length){
    var act = state.inputQueue.shift();
    RL.State.applyAction(state, act);
  }

  // 2) ИИ врагов
  if (RL.AI && typeof RL.AI.enemiesTurn === 'function'){
    RL.AI.enemiesTurn(state);
  }

  // 3) Рендер
  RL.Render.render(state, App.$field);

  // 4) Проверка смерти игрока
  if (state.player && state.player.hp <= 0){
    App.gameOver();
  }
};

// ====== GAME OVER + RESTART ======
App.gameOver = function(){
  App.isOver = true;
  App.stopLoop();
  App.showGameOver();
};

App.showGameOver = function(){
  // удалим старый, если вдруг есть
  $('#rl-gameover-overlay').remove();

  var $ov = $(`
    <div id="rl-gameover-overlay" class="rl-go-overlay">
      <div class="rl-go-panel">
        <div class="rl-go-title">Game Over</div>
        <button class="rl-go-btn" id="rl-restart-btn">Restart</button>
      </div>
    </div>
  `);
  $('body').append($ov);
  $('#rl-restart-btn').on('click', App.restart);
};

App.restart = function(){
  // снять оверлей
  $('#rl-gameover-overlay').remove();

  // отписать старые хоткеи (чтобы не было двойной подписки)
  $(document).off('keydown');

  // создать новое состояние и карту
  var state = RL.State.create();
  RL.MapGen.generate(state);
  RL.Input.bind(state);

  App.state = state;
  App.isOver = false;

  // первый рендер и запуск цикла
  RL.Render.render(state, App.$field);
  App.startLoop();
};

})();
