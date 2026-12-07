/**
 * GATE SHIFT — Complete Procedural Logic Puzzle
 * Pure Vanilla JS + HTML5 Canvas + Web Audio API + BFS Solvability Verifier
 */

(() => {
  'use strict';

  /* =========================================================================
   * 1. ЛОКАЛИЗАЦИЯ (EN по умолчанию / RU)
   * ========================================================================= */
  const I18N = {
    en: {
      subtitle: 'Tactile Spatial Puzzle',
      currentStage: 'STAGE',
      play: 'PLAY',
      achievements: 'Achievements',
      settings: 'Settings',
      level: 'STAGE',
      time: 'TIME',
      moves: 'MOVES',
      victoryTitle: 'STAGE CLEARED',
      timeLeft: 'Time Left',
      rating: 'Efficiency',
      nextLevel: 'NEXT STAGE',
      defeatTitle: 'TIME EXPIRED',
      defeatSub: 'Security gates have locked down.',
      tryAgain: 'TRY AGAIN',
      mainMenu: 'MAIN MENU',
      language: 'Language',
      theme: 'Theme',
      dark: 'Dark',
      light: 'Light',
      soundEffects: 'Sound Effects',
      resetProgress: 'Reset Progress',
      reset: 'Reset',
      resetConfirm: 'Reset all stage progress and achievements?',
      achievementUnlocked: 'ACHIEVEMENT UNLOCKED',
      tiers: ['NOVICE', 'ARCHITECT', 'TACTICIAN', 'GRANDMASTER'],
      tut1: 'Drag colored blocks to their matching glowing exits.',
      tutSwitch: 'Hold any block on a pressure pad to open energy gates!',
      winPhrases: [
        'Flawless spatial routing!',
        'Precision engineering!',
        'Sector cleared ahead of schedule!',
        'Masterful block manipulation!'
      ],
      ach: {
        first_win: { title: 'First Shift', desc: 'Complete your first stage.' },
        stage_5: { title: 'Spatial Apprentice', desc: 'Reach Stage 5.' },
        stage_15: { title: 'Gatekeeper', desc: 'Reach Stage 15.' },
        stage_30: { title: 'Master Architect', desc: 'Reach Stage 30.' },
        speedrunner: { title: 'Lightning Reflexes', desc: 'Clear a stage with over 75% time left.' },
        switch_master: { title: 'Circuit Breaker', desc: 'Clear a stage with energy gates.' },
        perfectionist: { title: 'Zero Waste', desc: 'Earn a 3-star efficiency rating.' }
      }
    },
    ru: {
      subtitle: 'Тактильная логическая головоломка',
      currentStage: 'УРОВЕНЬ',
      play: 'ИГРАТЬ',
      achievements: 'Достижения',
      settings: 'Настройки',
      level: 'УРОВЕНЬ',
      time: 'ВРЕМЯ',
      moves: 'ХОДЫ',
      victoryTitle: 'УРОВЕНЬ ПРОЙДЕН',
      timeLeft: 'Осталось',
      rating: 'Оценка',
      nextLevel: 'ДАЛЬШЕ',
      defeatTitle: 'ВРЕМЯ ВЫШЛО',
      defeatSub: 'Защитные шлюзы заблокированы.',
      tryAgain: 'ЗАНОВО',
      mainMenu: 'В МЕНЮ',
      language: 'Язык',
      theme: 'Тема',
      dark: 'Тёмная',
      light: 'Светлая',
      soundEffects: 'Звуковые эффекты',
      resetProgress: 'Сброс прогресса',
      reset: 'Сбросить',
      resetConfirm: 'Сбросить весь прогресс уровней и достижения?',
      achievementUnlocked: 'ДОСТИЖЕНИЕ ПОЛУЧЕНО',
      tiers: ['НОВИЧОК', 'ИНЖЕНЕР', 'ТАКТИК', 'ГРОССМЕЙСТЕР'],
      tut1: 'Перетаскивайте цветные блоки к выходам того же цвета.',
      tutSwitch: 'Удерживайте блок на кнопке, чтобы открыть лазерные ворота!',
      winPhrases: [
        'Безупречная логистика!',
        'Ювелирная точность!',
        'Сектор зачищен с запасом времени!',
        'Гениальное решение!'
      ],
      ach: {
        first_win: { title: 'Первый сдвиг', desc: 'Пройдите первый уровень.' },
        stage_5: { title: 'Ученик механика', desc: 'Дойдите до 5 уровня.' },
        stage_15: { title: 'Хранитель врат', desc: 'Дойдите до 15 уровня.' },
        stage_30: { title: 'Главный архитектор', desc: 'Дойдите до 30 уровня.' },
        speedrunner: { title: 'Молниеносный ум', desc: 'Пройдите уровень, сохранив >75% времени.' },
        switch_master: { title: 'Взломщик цепей', desc: 'Пройдите уровень с закрытыми воротами.' },
        perfectionist: { title: 'Ничего лишнего', desc: 'Получите 3 звезды за эффективность.' }
      }
    }
  };

  /* =========================================================================
   * 2. ЦВЕТОВАЯ ПАЛИТРА БЛОКОВ И ВЫХОДОВ
   * ========================================================================= */
  const BLOCK_COLORS = [
    { id: 'coral',   main: '#ff5a5f', light: '#ff8589', dark: '#c93438', glow: 'rgba(255, 90, 95, 0.55)' },
    { id: 'cyan',    main: '#06b6d4', light: '#4ad8f0', dark: '#088196', glow: 'rgba(6, 182, 212, 0.55)' },
    { id: 'amber',   main: '#f59e0b', light: '#fbbf24', dark: '#b87204', glow: 'rgba(245, 158, 11, 0.55)' },
    { id: 'emerald', main: '#10b981', light: '#4ade80', dark: '#087d56', glow: 'rgba(16, 185, 129, 0.55)' },
    { id: 'violet',  main: '#8b5cf6', light: '#b394fa', dark: '#5d32c7', glow: 'rgba(139, 92, 246, 0.55)' }
  ];

  /* =========================================================================
   * 3. СОХРАНЕНИЕ ПРОГРЕССА (localStorage)
   * ========================================================================= */
  const STORAGE_KEY = 'gateshift_save_v1';

  const defaultSave = {
    level: 1,
    lang: 'en',
    theme: 'dark',
    sound: true,
    unlockedAch: []
  };

  let saveData = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultSave };
      return { ...defaultSave, ...JSON.parse(raw) };
    } catch {
      return { ...defaultSave };
    }
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
    } catch (e) {
      console.warn('Storage save failed', e);
    }
  }

  /* =========================================================================
   * 4. ПРОЦЕДУРНЫЙ ЗВУКОВОЙ СИНТЕЗАТОР (Web Audio API)
   * ========================================================================= */
  class SoundEngine {
    constructor() {
      this.ctx = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    playTone(freq, type, duration, vol = 0.15, slideTo = null) {
      if (!saveData.sound) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + duration);
    }

    step() {
      this.playTone(240, 'triangle', 0.045, 0.12, 320);
    }

    bump() {
      this.playTone(110, 'sine', 0.07, 0.14, 70);
    }

    gateToggle(open) {
      if (open) {
        this.playTone(440, 'sine', 0.16, 0.14, 680);
      } else {
        this.playTone(340, 'sawtooth', 0.14, 0.09, 210);
      }
    }

    exitBlock() {
      this.playTone(523.25, 'sine', 0.18, 0.16, 783.99);
      setTimeout(() => this.playTone(1046.5, 'triangle', 0.22, 0.12), 70);
    }

    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        setTimeout(() => this.playTone(n, 'triangle', 0.28, 0.16), i * 85);
      });
    }

    lose() {
      this.playTone(300, 'sawtooth', 0.25, 0.12, 220);
      setTimeout(() => this.playTone(210, 'sawtooth', 0.35, 0.12, 140), 180);
    }
  }

  const sound = new SoundEngine();

  /* =========================================================================
   * 5. ПРОЦЕДУРНЫЙ ГЕНЕРАТОР УРОВНЕЙ + BFS-РЕШАТЕЛЬ
   * ========================================================================= */
  class LevelGenerator {
    /**
     * Генерирует гарантированно решаемый уровень заданного номера.
     */
    static generate(levelNum) {
      const config = this.getDifficultyConfig(levelNum);

      // Пробуем сгенерировать и проверить BFS-решателем до 45 попыток
      for (let attempt = 0; attempt < 45; attempt++) {
        const candidate = this.buildCandidate(config, levelNum + attempt * 997);
        if (!candidate) continue;

        const minMoves = this.solveBFS(candidate, 5500);
        if (minMoves !== -1 && minMoves >= config.minOptimalMoves) {
          candidate.optimalMoves = minMoves;
          candidate.timeLimit = Math.max(35, Math.round(minMoves * 4.5 + config.baseTime));
          return candidate;
        }
      }

      // Надёжный резервный генератор с упрощёнными ограничениями, но 100% проверенный BFS
      for (let fallback = 0; fallback < 40; fallback++) {
        const simpleCfg = {
          rows: 5,
          cols: 5,
          blockCount: Math.min(4, 2 + Math.floor(levelNum / 3)),
          irregular: false,
          walls: Math.min(2, Math.floor(levelNum / 4)),
          hasGate: false,
          minOptimalMoves: 2,
          baseTime: 50
        };
        const candidate = this.buildCandidate(simpleCfg, levelNum * 31 + fallback);
        if (candidate) {
          const minMoves = this.solveBFS(candidate, 4000);
          if (minMoves >= 2) {
            candidate.optimalMoves = minMoves;
            candidate.timeLimit = 60 + minMoves * 4;
            return candidate;
          }
        }
      }

      return this.createHandcraftedFallback(levelNum);
    }

    static getDifficultyConfig(lvl) {
      if (lvl <= 2) {
        return { rows: 5, cols: 5, blockCount: 2, irregular: false, walls: 0, hasGate: false, minOptimalMoves: 2, baseTime: 45 };
      }
      if (lvl <= 5) {
        return { rows: 5, cols: 6, blockCount: 3, irregular: false, walls: 2, hasGate: false, minOptimalMoves: 4, baseTime: 50 };
      }
      if (lvl <= 9) {
        return { rows: 6, cols: 6, blockCount: 4, irregular: true, walls: 3, hasGate: lvl >= 6, minOptimalMoves: 5, baseTime: 60 };
      }
      if (lvl <= 16) {
        return { rows: 6, cols: 7, blockCount: 5, irregular: true, walls: 4, hasGate: true, minOptimalMoves: 6, baseTime: 75 };
      }
      return {
        rows: 7,
        cols: 7,
        blockCount: Math.min(7, 5 + Math.floor((lvl - 15) / 6)),
        irregular: true,
        walls: 5,
        hasGate: true,
        minOptimalMoves: 7,
        baseTime: 90
      };
    }

    static buildCandidate(cfg, seed) {
      let s = seed % 2147483647;
      if (s <= 0) s += 2147483646;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
      const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

      const { rows, cols } = cfg;
      // 0 = пустая проходимая клетка, -1 = пустота вне поля (неправильная форма), 1 = стена
      const grid = Array.from({ length: rows }, () => Array(cols).fill(0));

      // Неправильная геометрия поля (срезаем углы / ниши)
      if (cfg.irregular) {
        const cutouts = randInt(1, 3);
        for (let c = 0; c < cutouts; c++) {
          const corner = randInt(0, 3);
          const cw = randInt(1, 2);
          const ch = randInt(1, 2);
          for (let r = 0; r < ch; r++) {
            for (let col = 0; col < cw; col++) {
              const rr = corner < 2 ? r : rows - 1 - r;
              const cc = corner % 2 === 0 ? col : cols - 1 - col;
              grid[rr][cc] = -1;
            }
          }
        }
      }

      // Собираем все возможные сегменты периметра для размещения выходов
      const perimeterSlots = this.collectPerimeterSlots(grid, rows, cols);
      if (perimeterSlots.length < 3) return null;

      // Перемешиваем слоты
      for (let i = perimeterSlots.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [perimeterSlots[i], perimeterSlots[j]] = [perimeterSlots[j], perimeterSlots[i]];
      }

      const colorPool = BLOCK_COLORS.slice(0, Math.min(BLOCK_COLORS.length, Math.max(2, cfg.blockCount)));
      const exits = [];
      const usedExitKeys = new Set();

      // Создаём выходы разной ширины (1, 2, 3)
      const desiredExits = Math.min(colorPool.length, Math.max(2, Math.min(4, cfg.blockCount)));
      for (let i = 0; i < desiredExits; i++) {
        const colObj = colorPool[i];
        const maxW = cfg.rows >= 6 ? 3 : 2;
        const desiredLen = i === 0 ? randInt(2, maxW) : randInt(1, maxW);

        const slot = this.findExitSpan(perimeterSlots, usedExitKeys, desiredLen, grid);
        if (!slot) continue;

        slot.cells.forEach(([r, c]) => usedExitKeys.add(`${slot.side}:${r},${c}`));
        exits.push({
          id: i + 1,
          colorId: colObj.id,
          color: colObj,
          side: slot.side, // 'top' | 'bottom' | 'left' | 'right'
          cells: slot.cells // массив [r, c] граничных клеток поля
        });
      }

      if (exits.length === 0) return null;

      // Размещаем блоки, совместимые по ширине с выходами их цвета
      const occupied = Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => grid[r][c] !== 0)
      );

      const blocks = [];
      const shapesCatalog = [
        { name: '1x1', cells: [[0, 0]], w: 1, h: 1 },
        { name: '1x2', cells: [[0, 0], [0, 1]], w: 2, h: 1 },
        { name: '2x1', cells: [[0, 0], [1, 0]], w: 1, h: 2 },
        { name: '2x2', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], w: 2, h: 2 },
        { name: '1x3', cells: [[0, 0], [0, 1], [0, 2]], w: 3, h: 1 },
        { name: 'L3',  cells: [[0, 0], [1, 0], [1, 1]], w: 2, h: 2 }
      ];

      for (let b = 0; b < cfg.blockCount; b++) {
        const targetExit = exits[b % exits.length];
        const exitLen = targetExit.cells.length;
        const isHorizontalExit = targetExit.side === 'top' || targetExit.side === 'bottom';

        // Выбираем форму, которая физически пролезет в targetExit
        const validShapes = shapesCatalog.filter(sh => {
          const requiredWidth = isHorizontalExit ? sh.w : sh.h;
          return requiredWidth <= exitLen;
        });

        const shape = validShapes[randInt(0, validShapes.length - 1)];
        let placed = false;

        for (let tries = 0; tries < 40; tries++) {
          const r0 = randInt(0, rows - shape.h);
          const c0 = randInt(0, cols - shape.w);

          const canPlace = shape.cells.every(([dr, dc]) => !occupied[r0 + dr][c0 + dc]);
          if (!canPlace) continue;

          shape.cells.forEach(([dr, dc]) => {
            occupied[r0 + dr][c0 + dc] = true;
          });

          blocks.push({
            id: b + 1,
            colorId: targetExit.colorId,
            color: targetExit.color,
            r: r0,
            c: c0,
            relCells: shape.cells,
            exited: false,
            exitAnim: 0,
            exitDir: null
          });
          placed = true;
          break;
        }

        if (!placed && blocks.length === 0) return null;
      }

      if (blocks.length < 2) return null;

      // Добавляем внутренние неподвижные стены
      let wallsPlaced = 0;
      for (let tries = 0; tries < 40 && wallsPlaced < cfg.walls; tries++) {
        const r = randInt(1, rows - 2);
        const c = randInt(1, cols - 2);
        if (!occupied[r][c]) {
          grid[r][c] = 1;
          occupied[r][c] = true;
          wallsPlaced++;
        }
      }

      // Добавляем закрытые ворота + нажимной переключатель на продвинутых уровнях
      let gate = null;
      let switchPad = null;

      if (cfg.hasGate) {
        // Ищем свободную клетку для переключателя
        const freeCells = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (!occupied[r][c]) freeCells.push([r, c]);
          }
        }
        if (freeCells.length >= 2) {
          const swIdx = randInt(0, freeCells.length - 1);
          const [sr, sc] = freeCells[swIdx];
          freeCells.splice(swIdx, 1);

          const gtIdx = randInt(0, freeCells.length - 1);
          const [gr, gc] = freeCells[gtIdx];

          switchPad = { r: sr, c: sc };
          gate = { r: gr, c: gc, open: false };
        }
      }

      return {
        rows,
        cols,
        grid,
        exits,
        blocks,
        gate,
        switchPad,
        optimalMoves: 4,
        timeLimit: 60
      };
    }

    static collectPerimeterSlots(grid, rows, cols) {
      const slots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] !== 0) continue;
          if (r === 0 || grid[r - 1][c] === -1) slots.push({ side: 'top', r, c });
          if (r === rows - 1 || grid[r + 1][c] === -1) slots.push({ side: 'bottom', r, c });
          if (c === 0 || grid[r][c - 1] === -1) slots.push({ side: 'left', r, c });
          if (c === cols - 1 || grid[r][c + 1] === -1) slots.push({ side: 'right', r, c });
        }
      }
      return slots;
    }

    static findExitSpan(perimeterSlots, usedKeys, len, grid) {
      for (const base of perimeterSlots) {
        const cells = [];
        let ok = true;
        for (let k = 0; k < len; k++) {
          const r = (base.side === 'left' || base.side === 'right') ? base.r + k : base.r;
          const c = (base.side === 'top' || base.side === 'bottom') ? base.c + k : base.c;
          if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length || grid[r][c] !== 0) {
            ok = false;
            break;
          }
          // Проверяем, что с внешней стороны действительно пустота
          const outR = base.side === 'top' ? r - 1 : base.side === 'bottom' ? r + 1 : r;
          const outC = base.side === 'left' ? c - 1 : base.side === 'right' ? c + 1 : c;
          const isOutside = outR < 0 || outR >= grid.length || outC < 0 || outC >= grid[0].length || grid[outR][outC] === -1;
          if (!isOutside || usedKeys.has(`${base.side}:${r},${c}`)) {
            ok = false;
            break;
          }
          cells.push([r, c]);
        }
        if (ok) return { side: base.side, cells };
      }
      return null;
    }

    /**
     * Алгоритм поиска в ширину (BFS) для гарантии решаемости.
     * Возвращает минимальное число сдвигов до победы или -1, если уровень нерешаем.
     */
    static solveBFS(level, maxStates = 5000) {
      const { rows, cols, grid, exits, blocks, gate, switchPad } = level;

      const encodeState = (posList) => posList.map(p => (p ? `${p[0]},${p[1]}` : 'X')).join('|');

      const initialPos = blocks.map(b => [b.r, b.c]);
      const queue = [{ pos: initialPos, dist: 0 }];
      const visited = new Set([encodeState(initialPos)]);

      const dirs = [
        { dr: -1, dc: 0, side: 'top' },
        { dr: 1, dc: 0, side: 'bottom' },
        { dr: 0, dc: -1, side: 'left' },
        { dr: 0, dc: 1, side: 'right' }
      ];

      let head = 0;
      while (head < queue.length) {
        if (head > maxStates) return -1;
        const { pos, dist } = queue[head++];

        if (pos.every(p => p === null)) {
          return dist;
        }

        // Проверяем, нажата ли кнопка переключателя в данном состоянии
        let gateOpen = !gate;
        if (gate && switchPad) {
          for (let i = 0; i < blocks.length; i++) {
            if (!pos[i]) continue;
            const [br, bc] = pos[i];
            if (blocks[i].relCells.some(([dr, dc]) => br + dr === switchPad.r && bc + dc === switchPad.c)) {
              gateOpen = true;
              break;
            }
          }
        }

        // Карта занятых клеток
        const occ = Array.from({ length: rows }, () => Array(cols).fill(-1));
        for (let i = 0; i < blocks.length; i++) {
          if (!pos[i]) continue;
          const [br, bc] = pos[i];
          for (const [dr, dc] of blocks[i].relCells) {
            occ[br + dr][bc + dc] = i;
          }
        }

        // Пробуем сдвинуть каждый активный блок в 4 направлениях
        for (let i = 0; i < blocks.length; i++) {
          if (!pos[i]) continue;
          const blk = blocks[i];
          const [startR, startC] = pos[i];

          for (const d of dirs) {
            let curR = startR;
            let curC = startC;

            // Симулируем скольжение на 1..N клеток
            for (let step = 1; step <= Math.max(rows, cols); step++) {
              const nextR = curR + d.dr;
              const nextC = curC + d.dc;

              // Проверка: может ли блок выйти в выход на этом шаге?
              if (this.canBlockExitAt(blk, curR, curC, d.side, exits)) {
                const nextPos = pos.slice();
                nextPos[i] = null;
                const key = encodeState(nextPos);
                if (!visited.has(key)) {
                  visited.add(key);
                  queue.push({ pos: nextPos, dist: dist + 1 });
                }
                break;
              }

              // Проверка коллизии при шаге на (nextR, nextC)
              let blocked = false;
              for (const [dr, dc] of blk.relCells) {
                const tr = nextR + dr;
                const tc = nextC + dc;
                if (tr < 0 || tr >= rows || tc < 0 || tc >= cols) {
                  blocked = true;
                  break;
                }
                if (grid[tr][tc] !== 0) {
                  blocked = true;
                  break;
                }
                if (!gateOpen && gate && tr === gate.r && tc === gate.c) {
                  blocked = true;
                  break;
                }
                if (occ[tr][tc] !== -1 && occ[tr][tc] !== i) {
                  blocked = true;
                  break;
                }
              }

              if (blocked) break;

              curR = nextR;
              curC = nextC;

              const nextPos = pos.slice();
              nextPos[i] = [curR, curC];
              const key = encodeState(nextPos);
              if (!visited.has(key)) {
                visited.add(key);
                queue.push({ pos: nextPos, dist: dist + 1 });
              }
            }
          }
        }
      }

      return -1;
    }

    static canBlockExitAt(blk, br, bc, side, exits) {
      // Находим внешнюю грань блока в направлении side
      const absCells = blk.relCells.map(([dr, dc]) => [br + dr, bc + dc]);
      let edgeCells = [];

      if (side === 'top') {
        const minR = Math.min(...absCells.map(c => c[0]));
        edgeCells = absCells.filter(c => c[0] === minR);
      } else if (side === 'bottom') {
        const maxR = Math.max(...absCells.map(c => c[0]));
        edgeCells = absCells.filter(c => c[0] === maxR);
      } else if (side === 'left') {
        const minC = Math.min(...absCells.map(c => c[1]));
        edgeCells = absCells.filter(c => c[1] === minC);
      } else if (side === 'right') {
        const maxC = Math.max(...absCells.map(c => c[1]));
        edgeCells = absCells.filter(c => c[1] === maxC);
      }

      // Проверяем, чтобы все клетки блока поперёк движения попадали в выход того же цвета
      const projSet = new Set(
        absCells.map(([r, c]) => (side === 'top' || side === 'bottom' ? c : r))
      );

      for (const ex of exits) {
        if (ex.side !== side || ex.colorId !== blk.colorId) continue;
        const exitSet = new Set(ex.cells.map(([r, c]) => `${r},${c}`));
        const exitAxisSet = new Set(
          ex.cells.map(([r, c]) => (side === 'top' || side === 'bottom' ? c : r))
        );

        // Все граничные клетки блока лежат на выходе и проекция блока помещается в ширину выхода
        const allEdgesOnExit = edgeCells.every(([r, c]) => exitSet.has(`${r},${c}`));
        const fitsWidth = [...projSet].every(coord => exitAxisSet.has(coord));
        if (allEdgesOnExit && fitsWidth) return true;
      }
      return false;
    }

    static createHandcraftedFallback(levelNum) {
      return {
        rows: 5,
        cols: 5,
        grid: [
          [0, 0, 0, 0, 0],
          [0, 0, 1, 0, 0],
          [0, 0, 0, 0, 0],
          [0, 1, 0, 0, 0],
          [0, 0, 0, 0, 0]
        ],
        exits: [
          { id: 1, colorId: 'coral', color: BLOCK_COLORS[0], side: 'right', cells: [[0, 4], [1, 4]] },
          { id: 2, colorId: 'cyan', color: BLOCK_COLORS[1], side: 'bottom', cells: [[4, 1], [4, 2]] }
        ],
        blocks: [
          { id: 1, colorId: 'coral', color: BLOCK_COLORS[0], r: 2, c: 0, relCells: [[0, 0], [0, 1]], exited: false, exitAnim: 0, exitDir: null },
          { id: 2, colorId: 'cyan', color: BLOCK_COLORS[1], r: 0, c: 3, relCells: [[0, 0], [1, 0]], exited: false, exitAnim: 0, exitDir: null }
        ],
        gate: null,
        switchPad: null,
        optimalMoves: 4,
        timeLimit: 60 + levelNum * 2
      };
    }
  }

  /* =========================================================================
   * 6. ИГРОВОЙ ДВИЖОК, ФИЗИКА СТОЛКНОВЕНИЙ И РЕНДЕРИНГ
   * ========================================================================= */
  class GateShiftGame {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');
      this.stageEl = document.getElementById('board-stage');

      this.levelData = null;
      this.state = 'MENU'; // 'MENU' | 'PLAYING' | 'WIN' | 'LOSE'
      this.moves = 0;
      this.timeLeft = 60;
      this.lastTimestamp = 0;

      // Геометрия отрисовки
      this.cellSize = 64;
      this.boardX = 0;
      this.boardY = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Перетаскивание
      this.drag = {
        active: false,
        block: null,
        pointerId: null,
        startScreenX: 0,
        startScreenY: 0,
        blockStartR: 0,
        blockStartC: 0,
        visualR: 0,
        visualC: 0,
        movedThisDrag: false,
        bumpCooldown: 0
      };

      // Визуальные частицы
      this.particles = [];
      this.pulsePhase = 0;

      this.bindEvents();
      this.applySettingsToUI();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resizeCanvas());

      // Кнопки главного меню
      document.getElementById('btn-play').addEventListener('click', () => {
        sound.init();
        sound.step();
        this.startLevel(saveData.level);
      });

      document.getElementById('btn-lang-quick').addEventListener('click', () => {
        saveData.lang = saveData.lang === 'en' ? 'ru' : 'en';
        persistSave();
        this.applySettingsToUI();
        sound.step();
      });

      document.getElementById('btn-theme-quick').addEventListener('click', () => {
        saveData.theme = saveData.theme === 'dark' ? 'light' : 'dark';
        persistSave();
        this.applySettingsToUI();
        sound.step();
      });

      document.getElementById('btn-sound-quick').addEventListener('click', () => {
        saveData.sound = !saveData.sound;
        persistSave();
        this.applySettingsToUI();
        if (saveData.sound) sound.step();
      });

      // Навигация HUD
      document.getElementById('btn-back-menu').addEventListener('click', () => {
        sound.step();
        this.showScreen('screen-menu');
        this.state = 'MENU';
      });

      document.getElementById('btn-restart').addEventListener('click', () => {
        sound.step();
        this.startLevel(saveData.level);
      });

      // Модальные окна победы/поражения
      document.getElementById('btn-next-level').addEventListener('click', () => {
        sound.step();
        this.hideAllModals();
        this.startLevel(saveData.level);
      });

      document.getElementById('btn-retry-level').addEventListener('click', () => {
        sound.step();
        this.hideAllModals();
        this.startLevel(saveData.level);
      });

      document.getElementById('btn-lose-menu').addEventListener('click', () => {
        sound.step();
        this.hideAllModals();
        this.showScreen('screen-menu');
        this.state = 'MENU';
      });

      // Настройки и достижения
      document.getElementById('btn-settings').addEventListener('click', () => {
        sound.step();
        document.getElementById('modal-settings').classList.remove('hidden');
      });

      document.getElementById('btn-achievements').addEventListener('click', () => {
        sound.step();
        this.renderAchievementsList();
        document.getElementById('modal-achievements').classList.remove('hidden');
      });

      document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
          sound.step();
          document.getElementById(btn.dataset.close).classList.add('hidden');
        });
      });

      // Переключатели в настройках
      document.querySelectorAll('#seg-lang button').forEach(btn => {
        btn.addEventListener('click', () => {
          saveData.lang = btn.dataset.val;
          persistSave();
          this.applySettingsToUI();
          sound.step();
        });
      });

      document.querySelectorAll('#seg-theme button').forEach(btn => {
        btn.addEventListener('click', () => {
          saveData.theme = btn.dataset.val;
          persistSave();
          this.applySettingsToUI();
          sound.step();
        });
      });

      document.getElementById('toggle-sound').addEventListener('click', () => {
        saveData.sound = !saveData.sound;
        persistSave();
        this.applySettingsToUI();
        if (saveData.sound) sound.step();
      });

      document.getElementById('btn-reset-data').addEventListener('click', () => {
        const dict = I18N[saveData.lang];
        if (confirm(dict.resetConfirm)) {
          saveData.level = 1;
          saveData.unlockedAch = [];
          persistSave();
          this.applySettingsToUI();
          sound.lose();
        }
      });

      // Pointer Events для точного управления мышью и пальцем
      this.canvas.addEventListener('pointerdown', e => this.onPointerDown(e));
      window.addEventListener('pointermove', e => this.onPointerMove(e));
      window.addEventListener('pointerup', e => this.onPointerUp(e));
      window.addEventListener('pointercancel', e => this.onPointerUp(e));
    }

    showScreen(id) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById(id).classList.add('active');
      if (id === 'screen-game') {
        requestAnimationFrame(() => this.resizeCanvas());
      }
    }

    hideAllModals() {
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.add('hidden'));
    }

    applySettingsToUI() {
      document.documentElement.setAttribute('data-theme', saveData.theme);
      const dict = I18N[saveData.lang];

      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (dict[key]) el.textContent = dict[key];
      });

      document.getElementById('btn-lang-quick').textContent = saveData.lang.toUpperCase();
      document.getElementById('btn-sound-quick').textContent = saveData.sound ? '🔊' : '🔇';
      document.getElementById('menu-level-num').textContent = saveData.level;

      const tierIdx = Math.min(3, Math.floor((saveData.level - 1) / 8));
      document.getElementById('menu-tier-tag').textContent = dict.tiers[tierIdx];

      document.querySelectorAll('#seg-lang button').forEach(b => {
        b.classList.toggle('active', b.dataset.val === saveData.lang);
      });
      document.querySelectorAll('#seg-theme button').forEach(b => {
        b.classList.toggle('active', b.dataset.val === saveData.theme);
      });
      document.getElementById('toggle-sound').classList.toggle('on', saveData.sound);
    }

    startLevel(levelNum) {
      this.hideAllModals();
      this.levelData = LevelGenerator.generate(levelNum);
      this.moves = 0;
      this.timeLeft = this.levelData.timeLimit;
      this.particles = [];
      this.drag.active = false;
      this.drag.block = null;

      // Инициализируем визуальные координаты блоков
      this.levelData.blocks.forEach(b => {
        b.visR = b.r;
        b.visC = b.c;
      });

      this.updateGateState(false);

      document.getElementById('hud-level').textContent = levelNum;
      document.getElementById('hud-moves').textContent = '0';
      this.updateTimerHUD();

      // Подсказка на 1 уровне и при первом появлении ворот
      const toast = document.getElementById('tutorial-toast');
      const tutText = document.getElementById('tutorial-text');
      const dict = I18N[saveData.lang];

      if (levelNum === 1) {
        tutText.textContent = dict.tut1;
        toast.classList.remove('hidden');
      } else if (this.levelData.gate && levelNum <= 8) {
        tutText.textContent = dict.tutSwitch;
        toast.classList.remove('hidden');
      } else {
        toast.classList.add('hidden');
      }

      this.state = 'PLAYING';
      this.showScreen('screen-game');
      this.resizeCanvas();
    }

    resizeCanvas() {
      if (!this.levelData) return;
      const rect = this.stageEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(rect.width * this.dpr);
      this.canvas.height = Math.floor(rect.height * this.dpr);
      this.canvas.style.width = `${rect.width}px`;
      this.canvas.style.height = `${rect.height}px`;

      // Оставляем место по краям для выходов (по 0.65 клетки с каждой стороны)
      const padCells = 1.4;
      const maxCellW = rect.width / (this.levelData.cols + padCells);
      const maxCellH = rect.height / (this.levelData.rows + padCells);
      this.cellSize = Math.floor(Math.min(maxCellW, maxCellH, 86));

      const boardW = this.levelData.cols * this.cellSize;
      const boardH = this.levelData.rows * this.cellSize;
      this.boardX = Math.floor((rect.width - boardW) / 2);
      this.boardY = Math.floor((rect.height - boardH) / 2);
    }

    /* -----------------------------------------------------------------------
     * УПРАВЛЕНИЕ И ФИЗИКА СТОЛКНОВЕНИЙ
     * ----------------------------------------------------------------------- */
    screenToGrid(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left - this.boardX;
      const y = clientY - rect.top - this.boardY;
      return {
        c: x / this.cellSize,
        r: y / this.cellSize
      };
    }

    onPointerDown(e) {
      if (this.state !== 'PLAYING' || !this.levelData) return;
      sound.init();

      const { r, c } = this.screenToGrid(e.clientX, e.clientY);
      const cellR = Math.floor(r);
      const cellC = Math.floor(c);

      // Ищем блок под пальцем/курсором
      for (let i = this.levelData.blocks.length - 1; i >= 0; i--) {
        const blk = this.levelData.blocks[i];
        if (blk.exited) continue;

        const hit = blk.relCells.some(([dr, dc]) => blk.r + dr === cellR && blk.c + dc === cellC);
        if (hit) {
          this.drag.active = true;
          this.drag.block = blk;
          this.drag.pointerId = e.pointerId;
          this.drag.startScreenX = e.clientX;
          this.drag.startScreenY = e.clientY;
          this.drag.blockStartR = blk.r;
          this.drag.blockStartC = blk.c;
          this.drag.movedThisDrag = false;
          this.canvas.setPointerCapture(e.pointerId);
          sound.step();
          break;
        }
      }
    }

    onPointerMove(e) {
      if (!this.drag.active || e.pointerId !== this.drag.pointerId || this.state !== 'PLAYING') return;
      const blk = this.drag.block;
      if (!blk || blk.exited) return;

      const dx = e.clientX - this.drag.startScreenX;
      const dy = e.clientY - this.drag.startScreenY;

      const targetR = this.drag.blockStartR + Math.round(dy / this.cellSize);
      const targetC = this.drag.blockStartC + Math.round(dx / this.cellSize);

      // Пошаговое движение по сетке (исключает пропуск стен и телепортацию)
      let safety = 0;
      while ((blk.r !== targetR || blk.c !== targetC) && safety < 16) {
        safety++;
        const stepR = Math.sign(targetR - blk.r);
        const stepC = Math.sign(targetC - blk.c);

        let moved = false;

        // Сначала пробуем сдвиг по оси с наибольшим отклонением
        const axes = Math.abs(dy) >= Math.abs(dx)
          ? [{ dr: stepR, dc: 0 }, { dr: 0, dc: stepC }]
          : [{ dr: 0, dc: stepC }, { dr: stepR, dc: 0 }];

        for (const axis of axes) {
          if (axis.dr === 0 && axis.dc === 0) continue;

          // Проверяем выход через цветные ворота!
          const side = axis.dr === -1 ? 'top' : axis.dr === 1 ? 'bottom' : axis.dc === -1 ? 'left' : 'right';
          if (LevelGenerator.canBlockExitAt(blk, blk.r, blk.c, side, this.levelData.exits)) {
            this.triggerBlockExit(blk, side);
            return;
          }

          if (this.canMoveBlockTo(blk, blk.r + axis.dr, blk.c + axis.dc)) {
            blk.r += axis.dr;
            blk.c += axis.dc;
            moved = true;

            if (!this.drag.movedThisDrag) {
              this.drag.movedThisDrag = true;
              this.moves++;
              document.getElementById('hud-moves').textContent = this.moves;
              document.getElementById('tutorial-toast').classList.add('hidden');
            }
            sound.step();
            this.updateGateState(true);
            break;
          }
        }

        if (!moved) {
          if (this.drag.bumpCooldown <= 0) {
            sound.bump();
            this.drag.bumpCooldown = 0.22;
          }
          break;
        }
      }
    }

    onPointerUp(e) {
      if (this.drag.active && e.pointerId === this.drag.pointerId) {
        this.drag.active = false;
        this.drag.block = null;
        this.drag.pointerId = null;
      }
    }

    canMoveBlockTo(blk, nextR, nextC) {
      const { rows, cols, grid, blocks, gate } = this.levelData;

      for (const [dr, dc] of blk.relCells) {
        const r = nextR + dr;
        const c = nextC + dc;

        // Границы поля
        if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
        // Пустоты неправильной геометрии или стены
        if (grid[r][c] !== 0) return false;
        // Закрытые энергетические ворота
        if (gate && !gate.open && r === gate.r && c === gate.c) return false;

        // Другие активные блоки
        for (const other of blocks) {
          if (other.id === blk.id || other.exited) continue;
          if (other.relCells.some(([odr, odc]) => other.r + odr === r && other.c + odc === c)) {
            return false;
          }
        }
      }
      return true;
    }

    updateGateState(playSound) {
      const { gate, switchPad, blocks } = this.levelData;
      if (!gate || !switchPad) return;

      const wasOpen = gate.open;
      let pressed = false;

      for (const blk of blocks) {
        if (blk.exited) continue;
        if (blk.relCells.some(([dr, dc]) => blk.r + dr === switchPad.r && blk.c + dc === switchPad.c)) {
          pressed = true;
          break;
        }
      }

      // Не закрываем ворота прямо поверх блока, если он уже заехал в проём
      if (!pressed) {
        const blockInsideGate = blocks.some(
          b => !b.exited && b.relCells.some(([dr, dc]) => b.r + dr === gate.r && b.c + dc === gate.c)
        );
        if (blockInsideGate) pressed = true;
      }

      gate.open = pressed;
      if (playSound && wasOpen !== gate.open) {
        sound.gateToggle(gate.open);
        this.spawnBurst(
          this.boardX + (gate.c + 0.5) * this.cellSize,
          this.boardY + (gate.r + 0.5) * this.cellSize,
          gate.open ? '#10b981' : '#ef4444',
          14
        );
      }
    }

    triggerBlockExit(blk, side) {
      blk.exited = true;
      blk.exitDir = side;
      blk.exitAnim = 0.01;

      if (!this.drag.movedThisDrag) {
        this.moves++;
        document.getElementById('hud-moves').textContent = this.moves;
      }

      this.drag.active = false;
      this.drag.block = null;
      this.updateGateState(true);
      sound.exitBlock();

      // Эффект частиц на выходе
      const centerCell = blk.relCells[0];
      const px = this.boardX + (blk.c + centerCell[1] + 0.5) * this.cellSize;
      const py = this.boardY + (blk.r + centerCell[0] + 0.5) * this.cellSize;
      this.spawnBurst(px, py, blk.color.main, 24);

      // Проверка победы
      if (this.levelData.blocks.every(b => b.exited)) {
        setTimeout(() => this.handleVictory(), 360);
      }
    }

    /* -----------------------------------------------------------------------
     * ПОБЕДА, ПОРАЖЕНИЕ И ДОСТИЖЕНИЯ
     * ----------------------------------------------------------------------- */
    handleVictory() {
      if (this.state !== 'PLAYING') return;
      this.state = 'WIN';
      sound.win();

      const completedLevel = saveData.level;
      const ratioTime = this.timeLeft / this.levelData.timeLimit;
      const optimal = this.levelData.optimalMoves || 4;
      const stars = this.moves <= optimal + 2 ? '★★★' : this.moves <= optimal + 6 ? '★★☆' : '★☆☆';

      // Проверка достижений
      this.unlockAchievement('first_win');
      if (completedLevel >= 5) this.unlockAchievement('stage_5');
      if (completedLevel >= 15) this.unlockAchievement('stage_15');
      if (completedLevel >= 30) this.unlockAchievement('stage_30');
      if (ratioTime >= 0.75) this.unlockAchievement('speedrunner');
      if (this.levelData.gate) this.unlockAchievement('switch_master');
      if (stars === '★★★') this.unlockAchievement('perfectionist');

      saveData.level = completedLevel + 1;
      persistSave();
      this.applySettingsToUI();

      const dict = I18N[saveData.lang];
      const phrase = dict.winPhrases[completedLevel % dict.winPhrases.length];

      document.getElementById('win-subtitle').textContent = phrase;
      document.getElementById('win-time').textContent = this.formatTime(this.timeLeft);
      document.getElementById('win-moves').textContent = this.moves;
      document.getElementById('win-stars').textContent = stars;

      // Праздничный салют частиц
      this.spawnBurst(this.canvas.width / (2 * this.dpr), this.canvas.height / (2 * this.dpr), '#10b981', 40);
      this.spawnBurst(this.canvas.width / (2 * this.dpr), this.canvas.height / (2 * this.dpr), '#38bdf8', 40);

      document.getElementById('modal-win').classList.remove('hidden');
    }

    handleDefeat() {
      if (this.state !== 'PLAYING') return;
      this.state = 'LOSE';
      this.drag.active = false;
      sound.lose();
      document.getElementById('modal-lose').classList.remove('hidden');
    }

    unlockAchievement(id) {
      if (saveData.unlockedAch.includes(id)) return;
      saveData.unlockedAch.push(id);
      persistSave();

      const dict = I18N[saveData.lang];
      const meta = dict.ach[id];
      if (!meta) return;

      const popup = document.getElementById('achievement-popup');
      document.getElementById('ach-toast-title').textContent = meta.title;
      popup.classList.remove('hidden');
      clearTimeout(this.achTimeout);
      this.achTimeout = setTimeout(() => popup.classList.add('hidden'), 3200);
    }

    renderAchievementsList() {
      const container = document.getElementById('achievements-list');
      const dict = I18N[saveData.lang];
      const icons = {
        first_win: '🚀',
        stage_5: '🧭',
        stage_15: '🛡️',
        stage_30: '👑',
        speedrunner: '⚡',
        switch_master: '🔌',
        perfectionist: '💎'
      };

      container.innerHTML = '';
      Object.keys(dict.ach).forEach(key => {
        const unlocked = saveData.unlockedAch.includes(key);
        const item = document.createElement('div');
        item.className = `ach-item ${unlocked ? 'unlocked' : ''}`;
        item.innerHTML = `
          <div class="ach-icon">${unlocked ? icons[key] : '🔒'}</div>
          <div class="ach-info">
            <h4>${dict.ach[key].title}</h4>
            <p>${dict.ach[key].desc}</p>
          </div>
        `;
        container.appendChild(item);
      });
    }

    /* -----------------------------------------------------------------------
     * ЦИКЛ ОБНОВЛЕНИЯ И ОТРИСОВКИ CANVAS
     * ----------------------------------------------------------------------- */
    formatTime(sec) {
      const s = Math.max(0, Math.ceil(sec));
      const m = Math.floor(s / 60);
      const rem = s % 60;
      return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }

    updateTimerHUD() {
      const el = document.getElementById('hud-timer');
      el.textContent = this.formatTime(this.timeLeft);
      el.classList.toggle('warning', this.timeLeft <= 10);
    }

    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 70 + Math.random() * 190;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 5,
          color,
          life: 1
        });
      }
    }

    loop(timestamp) {
      const dt = Math.min((timestamp - this.lastTimestamp) / 1000, 0.05) || 0.016;
      this.lastTimestamp = timestamp;
      this.pulsePhase += dt * 3.5;

      if (this.drag.bumpCooldown > 0) this.drag.bumpCooldown -= dt;

      if (this.state === 'PLAYING' && this.levelData) {
        this.timeLeft -= dt;
        this.updateTimerHUD();
        if (this.timeLeft <= 0) {
          this.timeLeft = 0;
          this.updateTimerHUD();
          this.handleDefeat();
        }
      }

      // Плавная интерполяция координат блоков
      if (this.levelData) {
        for (const blk of this.levelData.blocks) {
          blk.visR += (blk.r - blk.visR) * Math.min(1, dt * 24);
          blk.visC += (blk.c - blk.visC) * Math.min(1, dt * 24);

          if (blk.exited && blk.exitAnim < 1) {
            blk.exitAnim = Math.min(1, blk.exitAnim + dt * 4.5);
          }
        }
      }

      // Обновление частиц
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt * 1.8;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      this.render();
      requestAnimationFrame(this.loop);
    }

    render() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, w / this.dpr, h / this.dpr);

      if (!this.levelData) {
        ctx.restore();
        return;
      }

      const { rows, cols, grid, exits, blocks, gate, switchPad } = this.levelData;
      const cs = this.cellSize;
      const bx = this.boardX;
      const by = this.boardY;
      const isDark = saveData.theme === 'dark';

      // 1. Подложка и клетки игрового поля (с поддержкой неправильной геометрии)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] === -1) continue; // Пустота вне формы поля

          const x = bx + c * cs;
          const y = by + r * cs;

          // Внешний бортик вокруг активных клеток
          ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.85)' : 'rgba(203, 213, 225, 0.85)';
          this.roundRect(ctx, x - 4, y - 4, cs + 8, cs + 8, 14);
          ctx.fill();
        }
      }

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (grid[r][c] === -1) continue;
          const x = bx + c * cs;
          const y = by + r * cs;

          // Поверхность клетки
          ctx.fillStyle = isDark ? '#161f33' : '#f8fafc';
          this.roundRect(ctx, x + 2, y + 2, cs - 4, cs - 4, 10);
          ctx.fill();

          // Внутренняя микро-точка
          ctx.fillStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.08)';
          ctx.beginPath();
          ctx.arc(x + cs / 2, y + cs / 2, 2.2, 0, Math.PI * 2);
          ctx.fill();

          // Неподвижные препятствия (Стены)
          if (grid[r][c] === 1) {
            const pad = 4;
            ctx.fillStyle = isDark ? '#334155' : '#94a3b8';
            this.roundRect(ctx, x + pad, y + pad, cs - pad * 2, cs - pad * 2, 11);
            ctx.fill();

            // Диагональная штриховка препятствия
            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.16)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 12, y + cs - 12);
            ctx.lineTo(x + cs - 12, y + 12);
            ctx.stroke();
          }
        }
      }

      // 2. Цветные выходы по периметру
      for (const ex of exits) {
        const pulse = 0.75 + 0.25 * Math.sin(this.pulsePhase);
        ctx.save();
        ctx.shadowColor = ex.color.main;
        ctx.shadowBlur = 14 * pulse;
        ctx.fillStyle = ex.color.main;

        for (const [r, c] of ex.cells) {
          const x = bx + c * cs;
          const y = by + r * cs;
          const thick = Math.max(8, cs * 0.16);

          if (ex.side === 'top') {
            this.roundRect(ctx, x + 4, y - thick - 2, cs - 8, thick, 5);
          } else if (ex.side === 'bottom') {
            this.roundRect(ctx, x + 4, y + cs + 2, cs - 8, thick, 5);
          } else if (ex.side === 'left') {
            this.roundRect(ctx, x - thick - 2, y + 4, thick, cs - 8, 5);
          } else if (ex.side === 'right') {
            this.roundRect(ctx, x + cs + 2, y + 4, thick, cs - 8, 5);
          }
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Нажимной переключатель (Кнопка)
      if (switchPad) {
        const sx = bx + (switchPad.c + 0.5) * cs;
        const sy = by + (switchPad.r + 0.5) * cs;
        const active = gate && gate.open;

        ctx.save();
        ctx.fillStyle = active ? 'rgba(16, 185, 129, 0.25)' : 'rgba(245, 158, 11, 0.2)';
        ctx.beginPath();
        ctx.arc(sx, sy, cs * 0.34, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = active ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(sx, sy, cs * 0.22, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Энергетические ворота
      if (gate) {
        const gx = bx + gate.c * cs;
        const gy = by + gate.r * cs;

        ctx.save();
        if (!gate.open) {
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 12;
          ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
          this.roundRect(ctx, gx + 5, gy + 5, cs - 10, cs - 10, 10);
          ctx.fill();

          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
          ctx.strokeRect(gx + 8, gy + 8, cs - 16, cs - 16);

          // Лазерные полосы
          ctx.beginPath();
          ctx.moveTo(gx + 8, gy + cs / 2);
          ctx.lineTo(gx + cs - 8, gy + cs / 2);
          ctx.moveTo(gx + cs / 2, gy + 8);
          ctx.lineTo(gx + cs / 2, gy + cs - 8);
          ctx.stroke();
        } else {
          // Открытое состояние — едва заметная зелёная рамка
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 2;
          ctx.strokeRect(gx + 8, gy + 8, cs - 16, cs - 16);
        }
        ctx.restore();
      }

      // 5. Подвижные цветные полимино-блоки
      for (const blk of blocks) {
        if (blk.exited && blk.exitAnim >= 1) continue;
        this.drawBlock(ctx, blk, bx, by, cs);
      }

      // 6. Частицы
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    }

    drawBlock(ctx, blk, bx, by, cs) {
      ctx.save();

      let offsetX = 0;
      let offsetY = 0;
      let scale = 1;

      if (blk.exited) {
        const t = blk.exitAnim;
        const slide = t * cs * 1.1;
        if (blk.exitDir === 'top') offsetY = -slide;
        if (blk.exitDir === 'bottom') offsetY = slide;
        if (blk.exitDir === 'left') offsetX = -slide;
        if (blk.exitDir === 'right') offsetX = slide;
        ctx.globalAlpha = 1 - t;
        scale = 1 - t * 0.25;
      }

      const isDragged = this.drag.active && this.drag.block && this.drag.block.id === blk.id;
      const pad = isDragged ? 3 : 5;

      // Рисуем единый монолитный полимино-блок по его клеткам
      ctx.shadowColor = isDragged ? blk.color.glow : 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = isDragged ? 18 : 10;
      ctx.shadowOffsetY = isDragged ? 8 : 4;

      const cellSet = new Set(blk.relCells.map(([dr, dc]) => `${dr},${dc}`));

      for (const [dr, dc] of blk.relCells) {
        const x = bx + (blk.visC + dc) * cs + offsetX;
        const y = by + (blk.visR + dr) * cs + offsetY;

        const hasTop = cellSet.has(`${dr - 1},${dc}`);
        const hasBot = cellSet.has(`${dr + 1},${dc}`);
        const hasLeft = cellSet.has(`${dr},${dc - 1}`);
        const hasRight = cellSet.has(`${dr},${dc + 1}`);

        const left = x + (hasLeft ? 0 : pad);
        const top = y + (hasTop ? 0 : pad);
        const right = x + cs - (hasRight ? 0 : pad);
        const bottom = y + cs - (hasBot ? 0 : pad);
        const w = (right - left) * scale;
        const h = (bottom - top) * scale;

        const grad = ctx.createLinearGradient(left, top, left, bottom);
        grad.addColorStop(0, blk.color.light);
        grad.addColorStop(0.25, blk.color.main);
        grad.addColorStop(1, blk.color.dark);

        ctx.fillStyle = grad;
        this.roundRect(ctx, left, top, w, h, 11);
        ctx.fill();
      }

      // Отключаем тень для внутренних тактильных насечек
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Тактильная метка захвата в первой клетке блока
      const [r0, c0] = blk.relCells[0];
      const cx = bx + (blk.visC + c0 + 0.5) * cs + offsetX;
      const cy = by + (blk.visR + r0 + 0.5) * cs + offsetY;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(3, cs * 0.08), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    roundRect(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }
  }

  // Запуск приложения после загрузки DOM
  window.addEventListener('DOMContentLoaded', () => {
    window.gateShift = new GateShiftGame();
  });
})();
