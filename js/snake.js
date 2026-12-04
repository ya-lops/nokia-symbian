(function () {
  window.Symbian = window.Symbian || {};

  const GRID = 20;
  const CELL = 12; // 240x240 canvas
  const STORAGE_KEY = "nokia_s60_snake_best";

  const SPEEDS = [
    { label: "Медленно", ms: 170 },
    { label: "Средне", ms: 120 },
    { label: "Быстро", ms: 80 }
  ];

  function loadBest() {
    try {
      return parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(val) {
    try {
      localStorage.setItem(STORAGE_KEY, String(val));
    } catch (e) {}
  }

  function createSnakeGame() {
    let mode = "menu"; // menu | playing | paused | gameover
    let menuIndex = 0;
    let speedIndex = 1;
    let wallsSolid = false;

    let snake = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 12, y: 10 };
    let bonus = null; // { x, y, ttl }
    let eatsSinceBonus = 0;
    let score = 0;
    let bestScore = loadBest();
    let tickTimer = null;
    let renderCb = null;

    function stopLoop() {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
    }

    function randomFreeCell() {
      for (let tries = 0; tries < 200; tries++) {
        const x = Math.floor(Math.random() * GRID);
        const y = Math.floor(Math.random() * GRID);
        const onSnake = snake.some(function (s) { return s.x === x && s.y === y; });
        const onFood = food && food.x === x && food.y === y;
        const onBonus = bonus && bonus.x === x && bonus.y === y;
        if (!onSnake && !onFood && !onBonus) {
          return { x: x, y: y };
        }
      }
      return { x: 0, y: 0 };
    }

    function startNewGame() {
      stopLoop();
      snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
        { x: 7, y: 10 }
      ];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      score = 0;
      bonus = null;
      eatsSinceBonus = 0;
      food = randomFreeCell();
      mode = "playing";
      startLoop();
      if (renderCb) renderCb();
    }

    function startLoop() {
      stopLoop();
      tickTimer = setInterval(step, SPEEDS[speedIndex].ms);
    }

    function step() {
      if (mode !== "playing") return;
      dir = nextDir;

      let nx = snake[0].x + dir.x;
      let ny = snake[0].y + dir.y;

      if (wallsSolid) {
        if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID) {
          endGame();
          return;
        }
      } else {
        nx = (nx + GRID) % GRID;
        ny = (ny + GRID) % GRID;
      }

      const willEatFood = nx === food.x && ny === food.y;
      const bodyToCheck = willEatFood ? snake : snake.slice(0, -1);
      if (bodyToCheck.some(function (seg) { return seg.x === nx && seg.y === ny; })) {
        endGame();
        return;
      }

      snake.unshift({ x: nx, y: ny });

      if (willEatFood) {
        score += 10;
        eatsSinceBonus += 1;
        window.Symbian.Sound.playSnakeEat();
        food = randomFreeCell();
        if (!bonus && eatsSinceBonus >= 5) {
          eatsSinceBonus = 0;
          const pos = randomFreeCell();
          bonus = { x: pos.x, y: pos.y, ttl: 28 };
        }
      } else {
        snake.pop();
      }

      if (bonus) {
        if (nx === bonus.x && ny === bonus.y) {
          score += 35;
          bonus = null;
          window.Symbian.Sound.playSnakeBonus();
        } else {
          bonus.ttl -= 1;
          if (bonus.ttl <= 0) {
            bonus = null;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        saveBest(bestScore);
      }

      drawCanvas();
      updateHud();
    }

    function endGame() {
      stopLoop();
      mode = "gameover";
      window.Symbian.Sound.playSnakeGameOver();
      if (renderCb) renderCb();
    }

    function updateHud() {
      const scoreEl = document.getElementById("snake-score-val");
      const bonusEl = document.getElementById("snake-bonus-val");
      if (scoreEl) scoreEl.textContent = "Счёт: " + score;
      if (bonusEl) {
        bonusEl.textContent = bonus ? ("★ " + bonus.ttl) : ("Рекорд: " + bestScore);
      }
    }

    function drawCanvas() {
      const canvas = document.getElementById("snake-canvas");
      if (!canvas) return;
      const g = canvas.getContext("2d");

      g.fillStyle = "#9bbc0f";
      g.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle retro pixel grid
      g.fillStyle = "rgba(15, 56, 15, 0.08)";
      for (let x = 0; x < GRID; x++) {
        for (let y = 0; y < GRID; y++) {
          g.fillRect(x * CELL + 5, y * CELL + 5, 2, 2);
        }
      }

      // Border if solid walls
      if (wallsSolid) {
        g.strokeStyle = "#0f380f";
        g.lineWidth = 4;
        g.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
      }

      // Food
      g.fillStyle = "#0f380f";
      const fx = food.x * CELL;
      const fy = food.y * CELL;
      g.fillRect(fx + 4, fy + 1, 4, 4);
      g.fillRect(fx + 1, fy + 4, 4, 4);
      g.fillRect(fx + 7, fy + 4, 4, 4);
      g.fillRect(fx + 4, fy + 7, 4, 4);

      // Bonus fruit
      if (bonus && (bonus.ttl % 2 === 0 || bonus.ttl > 8)) {
        g.fillStyle = "#306230";
        g.fillRect(bonus.x * CELL + 1, bonus.y * CELL + 1, CELL - 2, CELL - 2);
        g.fillStyle = "#0f380f";
        g.fillRect(bonus.x * CELL + 3, bonus.y * CELL + 3, CELL - 6, CELL - 6);
      }

      // Snake
      for (let i = 0; i < snake.length; i++) {
        const seg = snake[i];
        g.fillStyle = i === 0 ? "#0f380f" : "#306230";
        g.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
        if (i === 0) {
          g.fillStyle = "#9bbc0f";
          g.fillRect(seg.x * CELL + 3, seg.y * CELL + 3, 2, 2);
          g.fillRect(seg.x * CELL + 7, seg.y * CELL + 3, 2, 2);
        }
      }
    }

    function setDirection(dx, dy) {
      if (dir.x === -dx && dir.y === -dy) return;
      nextDir = { x: dx, y: dy };
    }

    return {
      setRenderCallback: function (cb) {
        renderCb = cb;
      },

      onOpen: function () {
        mode = "menu";
        menuIndex = 0;
        stopLoop();
      },

      onClose: function () {
        stopLoop();
      },

      pauseIfRunning: function () {
        if (mode === "playing") {
          mode = "paused";
          stopLoop();
        }
      },

      getSoftkeys: function () {
        if (mode === "menu") return ["Выбор", "", "Выход"];
        if (mode === "playing") return ["Пауза", "", "Меню"];
        if (mode === "paused") return ["Дальше", "", "Меню"];
        return ["Заново", "", "Меню"];
      },

      render: function (container) {
        if (mode === "menu") {
          const items = [
            "Новая игра",
            "Скорость: " + SPEEDS[speedIndex].label,
            "Границы: " + (wallsSolid ? "Стены" : "Проход"),
            "Рекорд: " + bestScore
          ];
          container.innerHTML =
            '<div class="snake-wrap">' +
              '<div class="snake-hud"><span>ЗМЕЙКА II</span><span>NOKIA</span></div>' +
              '<div style="width:100%;padding:12px 10px;display:flex;flex-direction:column;gap:6px;">' +
                items.map(function (label, idx) {
                  const sel = idx === menuIndex ? "background:#0f380f;color:#9bbc0f;" : "border:1px solid #0f380f;";
                  return '<div style="padding:7px 9px;border-radius:4px;font-weight:700;font-size:12px;' + sel + '">' + label + '</div>';
                }).join("") +
              '</div>' +
              '<div style="font-size:10px;padding:6px;text-align:center;">Управление: джойстик или 2, 4, 6, 8</div>' +
            '</div>';
          return;
        }

        container.innerHTML =
          '<div class="snake-wrap">' +
            '<div class="snake-hud">' +
              '<span id="snake-score-val">Счёт: ' + score + '</span>' +
              '<span id="snake-bonus-val">' + (bonus ? ("★ " + bonus.ttl) : ("Рекорд: " + bestScore)) + '</span>' +
            '</div>' +
            '<div style="position:relative;display:flex;align-items:center;justify-content:center;flex:1;">' +
              '<canvas id="snake-canvas" class="snake-canvas" width="240" height="240"></canvas>' +
              (mode === "paused"
                ? '<div style="position:absolute;background:rgba(155,188,15,0.92);border:2px solid #0f380f;padding:10px 16px;font-weight:700;font-size:14px;">ПАУЗА</div>'
                : (mode === "gameover"
                  ? '<div style="position:absolute;background:rgba(155,188,15,0.94);border:2px solid #0f380f;padding:10px 14px;text-align:center;font-weight:700;">' +
                      '<div style="font-size:14px;margin-bottom:4px;">ИГРА ОКОНЧЕНА</div>' +
                      '<div style="font-size:12px;">Счёт: ' + score + ' | Рекорд: ' + bestScore + '</div>' +
                    '</div>'
                  : '')) +
            '</div>' +
          '</div>';
        drawCanvas();
      },

      onKey: function (key) {
        if (mode === "menu") {
          if (key === "up") {
            menuIndex = (menuIndex + 3) % 4;
            return true;
          }
          if (key === "down") {
            menuIndex = (menuIndex + 1) % 4;
            return true;
          }
          if (key === "ok" || key === "soft-left") {
            if (menuIndex === 0) startNewGame();
            else if (menuIndex === 1) speedIndex = (speedIndex + 1) % SPEEDS.length;
            else if (menuIndex === 2) wallsSolid = !wallsSolid;
            return true;
          }
          if (key === "soft-right") {
            return "exit";
          }
          return true;
        }

        if (mode === "playing") {
          if (key === "up" || key === "2") setDirection(0, -1);
          else if (key === "down" || key === "8") setDirection(0, 1);
          else if (key === "left" || key === "4") setDirection(-1, 0);
          else if (key === "right" || key === "6") setDirection(1, 0);
          else if (key === "soft-left" || key === "ok") {
            mode = "paused";
            stopLoop();
          } else if (key === "soft-right") {
            stopLoop();
            mode = "menu";
          }
          return true;
        }

        if (mode === "paused") {
          if (key === "soft-left" || key === "ok") {
            mode = "playing";
            startLoop();
          } else if (key === "soft-right") {
            stopLoop();
            mode = "menu";
          }
          return true;
        }

        if (mode === "gameover") {
          if (key === "soft-left" || key === "ok") {
            startNewGame();
          } else if (key === "soft-right") {
            mode = "menu";
          }
          return true;
        }

        return false;
      }
    };
  }

  window.Symbian.Snake = createSnakeGame();
})();
