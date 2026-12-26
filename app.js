// Trace & Say — Main Interactive Tracing Engine

(function () {
  const STORAGE_KEY = 'trace-and-say-earned-v1';
  const LANG_STORAGE_KEY = 'trace-and-say-lang-v1';
  const COMPLETION_THRESHOLD = 0.78; // Forgiving 78% checkpoint coverage for little fingers

  // DOM References
  const paperBoard = document.getElementById('paper-board');
  const canvas = document.getElementById('trace-canvas');
  const ctx = canvas.getContext('2d');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  const geometrySvg = document.getElementById('geometry-svg');

  const wordEmojiEl = document.getElementById('word-emoji');
  const wordTitleEl = document.getElementById('word-title');
  const wordSubtitleEl = document.getElementById('word-subtitle');
  const wordPillBtn = document.getElementById('btn-speak-word');
  const progressFillEl = document.getElementById('progress-fill');
  const progressStarEl = document.getElementById('progress-star');

  const celebrationBanner = document.getElementById('celebration-banner');
  const celebrationEmoji = document.getElementById('celebration-emoji');
  const celebrationText = document.getElementById('celebration-text');

  const pickerModal = document.getElementById('picker-modal');
  const pickerTitle = document.getElementById('picker-title');
  const pickerGrid = document.getElementById('picker-grid');

  const langToggleBtn = document.getElementById('btn-lang-toggle');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const iconSoundOff = document.getElementById('icon-sound-off');

  // App State
  let langMode = 'both'; // 'both' (EN+ES) | 'en' | 'es'
  try {
    const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
    if (savedLang === 'both' || savedLang === 'en' || savedLang === 'es') {
      langMode = savedLang;
    }
  } catch (_) {}

  function buildShuffledDeck(avoidFirstId) {
    const arr = (window.TRACE_ALL_ITEMS || []).slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (avoidFirstId && arr.length > 1 && arr[0].id === avoidFirstId) {
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    }
    return arr;
  }

  let deck = buildShuffledDeck();
  let itemIndex = 0;
  let activeColor = '#FF595E';
  let rainbowHue = 0;
  let isDrawing = false;
  let activePointerId = null;
  let lastPoint = null;
  let completedCurrent = false;

  // Canvas geometry state (CSS pixels)
  let boardWidth = 360;
  let boardHeight = 360;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let drawBox = { x: 0, y: 0, size: 300 };

  // Tracing geometry & user strokes
  let checkpoints = []; // [{ x, y, hit, strokeIdx }]
  let startPoints = []; // [{ x, y, strokeIdx }]
  let userStrokes = []; // [{ color, points: [{x, y, hue?}] }]
  let sparkles = [];
  let confettiPieces = [];
  let animFrameId = null;
  let pulsePhase = 0;

  // Earned stars persistence
  let earnedIds = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(saved)) earnedIds = new Set(saved);
  } catch (_) {}

  function saveEarned() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...earnedIds]));
    } catch (_) {}
  }

  function currentItem() {
    return deck[itemIndex % deck.length];
  }

  // Convert normalized 0..100 coordinates into canvas CSS pixels
  function normToCanvas(nx, ny) {
    return {
      x: drawBox.x + (nx / 100) * drawBox.size,
      y: drawBox.y + (ny / 100) * drawBox.size
    };
  }

  // Build evenly spaced checkpoints along each SVG path string
  function buildCheckpoints(item) {
    checkpoints = [];
    startPoints = [];
    geometrySvg.innerHTML = '';

    const svgNS = 'http://www.w3.org/2000/svg';
    item.strokes.forEach((d, strokeIdx) => {
      const pathEl = document.createElementNS(svgNS, 'path');
      pathEl.setAttribute('d', d);
      geometrySvg.appendChild(pathEl);

      const totalLen = pathEl.getTotalLength();
      if (!totalLen || !isFinite(totalLen)) return;

      const startPt = pathEl.getPointAtLength(0);
      startPoints.push({
        nx: startPt.x,
        ny: startPt.y,
        strokeIdx
      });

      // Sample a checkpoint every ~5.5 normalized units
      const count = Math.max(8, Math.round(totalLen / 5.5));
      for (let i = 0; i <= count; i++) {
        const pt = pathEl.getPointAtLength((i / count) * totalLen);
        checkpoints.push({
          nx: pt.x,
          ny: pt.y,
          hit: false,
          strokeIdx
        });
      }
    });
  }

  // Resize canvases cleanly on screen / orientation changes
  function resizeCanvases() {
    const rect = paperBoard.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    boardWidth = rect.width;
    boardHeight = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [canvas, confettiCanvas].forEach((c) => {
      c.width = Math.round(boardWidth * dpr);
      c.height = Math.round(boardHeight * dpr);
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Leave comfortable room for the progress bar at the top
    const topMargin = 38;
    const pad = 16;
    const availW = Math.max(120, boardWidth - pad * 2);
    const availH = Math.max(120, boardHeight - topMargin - pad);
    const size = Math.min(availW, availH);

    drawBox = {
      x: (boardWidth - size) / 2,
      y: topMargin + (availH - size) / 2,
      size
    };

    render();
  }

  // Draw the guide shape/letter, checkpoints, starting dot, user strokes & sparkles
  function render() {
    ctx.clearRect(0, 0, boardWidth, boardHeight);

    const item = currentItem();
    if (!item) return;

    // 1. Subtle paper horizontal guide lines for letters & numbers
    if (item.kind !== 'shape') {
      ctx.save();
      ctx.strokeStyle = 'rgba(204, 184, 155, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      [18, 50, 82].forEach((ny) => {
        const y = normToCanvas(0, ny).y;
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(boardWidth - 20, y);
        ctx.stroke();
      });
      ctx.restore();
    }

    // 2. Render SVG paths transformed into drawBox
    ctx.save();
    ctx.translate(drawBox.x, drawBox.y);
    const scale = drawBox.size / 100;
    ctx.scale(scale, scale);

    // Soft silhouette fill for shapes
    if (item.kind === 'shape' && item.fillColor) {
      ctx.fillStyle = item.fillColor;
      item.strokes.forEach((d) => {
        const p2d = new Path2D(d);
        ctx.fill(p2d);
      });
    }

    // Wide soft track under-stroke (makes target feel inviting)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = completedCurrent ? 'rgba(66, 184, 131, 0.22)' : 'rgba(218, 200, 175, 0.42)';
    ctx.lineWidth = 9.5;
    item.strokes.forEach((d) => {
      ctx.stroke(new Path2D(d));
    });

    // Crisp dashed guide line down the center
    ctx.strokeStyle = completedCurrent ? '#42B883' : '#B9A389';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([3.6, 3.6]);
    item.strokes.forEach((d) => {
      ctx.stroke(new Path2D(d));
    });
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Gently glowing traced checkpoint dots
    checkpoints.forEach((cp) => {
      if (!cp.hit) return;
      const pt = normToCanvas(cp.nx, cp.ny);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, Math.max(4, drawBox.size * 0.014), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(66, 184, 131, 0.35)';
      ctx.fill();
    });

    // 4. User's crayon strokes
    const brushWidth = Math.max(16, Math.round(drawBox.size * 0.068));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    userStrokes.forEach((stroke) => {
      const pts = stroke.points;
      if (!pts.length) return;

      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, brushWidth / 2, 0, Math.PI * 2);
        ctx.fillStyle = stroke.color === 'rainbow' ? `hsl(${pts[0].hue}, 88%, 56%)` : stroke.color;
        ctx.fill();
        return;
      }

      if (stroke.color === 'rainbow') {
        for (let i = 1; i < pts.length; i++) {
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(pts[i].x, pts[i].y);
          ctx.strokeStyle = `hsl(${pts[i].hue}, 88%, 55%)`;
          ctx.lineWidth = brushWidth;
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const midX = (pts[i].x + pts[i + 1].x) / 2;
          const midY = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(last.x, last.y);
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = brushWidth;
        ctx.stroke();
      }
    });

    // 5. Pulsing Start Dot — show the next untraced stroke's start dot (avoids overlapping dots)
    if (!completedCurrent && startPoints.length) {
      const pulse = 1 + Math.sin(pulsePhase) * 0.16;
      const nextStart = startPoints.find((sp) => {
        const strokeCps = checkpoints.filter((c) => c.strokeIdx === sp.strokeIdx);
        const hitInStroke = strokeCps.filter((c) => c.hit).length;
        return strokeCps.length > 0 && hitInStroke / strokeCps.length < 0.75;
      });

      if (nextStart) {
        const pt = normToCanvas(nextStart.nx, nextStart.ny);
        const r = Math.max(10, drawBox.size * 0.036);

        // Outer halo
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r * 1.45 * pulse, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 122, 89, 0.24)';
        ctx.fill();

        // Inner bright dot
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fillStyle = '#FF7A59';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Stroke number if multi-stroke
        if (startPoints.length > 1) {
          ctx.fillStyle = '#FFFFFF';
          ctx.font = `700 ${Math.round(r * 1.15)}px Fredoka, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(nextStart.strokeIdx + 1), pt.x, pt.y + 1);
        }
      }
    }

    // 6. Sparkle particles
    sparkles.forEach((s) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.color;
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      const sz = s.size * s.life;
      ctx.beginPath();
      ctx.moveTo(0, -sz);
      ctx.lineTo(sz * 0.35, -sz * 0.35);
      ctx.lineTo(sz, 0);
      ctx.lineTo(sz * 0.35, sz * 0.35);
      ctx.lineTo(0, sz);
      ctx.lineTo(-sz * 0.35, sz * 0.35);
      ctx.lineTo(-sz, 0);
      ctx.lineTo(-sz * 0.35, -sz * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  function spawnSparkles(x, y, color) {
    const palette = color === 'rainbow'
      ? ['#FF595E', '#FFCA3A', '#52B788', '#1982C4', '#8338EC']
      : [color, '#FFC83D', '#FFFFFF'];
    for (let i = 0; i < 3; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 1.8;
      sparkles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        life: 1.0,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function launchConfetti() {
    confettiPieces = [];
    const colors = ['#FF595E', '#FF924C', '#FFCA3A', '#42B883', '#1982C4', '#8338EC'];
    for (let i = 0; i < 70; i++) {
      confettiPieces.push({
        x: boardWidth * 0.5 + (Math.random() - 0.5) * 120,
        y: boardHeight * 0.42 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 9,
        vy: -5 - Math.random() * 7,
        size: 7 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1.0
      });
    }
  }

  function animationLoop() {
    pulsePhase += 0.08;

    // Update sparkles
    if (sparkles.length) {
      sparkles.forEach((s) => {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.035;
        s.rot += 0.08;
      });
      sparkles = sparkles.filter((s) => s.life > 0);
    }

    render();

    // Update & render confetti
    confettiCtx.clearRect(0, 0, boardWidth, boardHeight);
    if (confettiPieces.length) {
      confettiPieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.life -= 0.009;

        confettiCtx.save();
        confettiCtx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate(p.rot);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        confettiCtx.restore();
      });
      confettiPieces = confettiPieces.filter((p) => p.life > 0 && p.y < boardHeight + 30);
    }

    animFrameId = requestAnimationFrame(animationLoop);
  }

  // Check proximity of finger point against guide checkpoints
  function checkTracingProgress(x, y) {
    if (completedCurrent || !checkpoints.length) return;

    const hitRadius = Math.max(24, drawBox.size * 0.11);
    const hitRadiusSq = hitRadius * hitRadius;
    let newlyHit = 0;

    for (let i = 0; i < checkpoints.length; i++) {
      const cp = checkpoints[i];
      if (cp.hit) continue;
      const pt = normToCanvas(cp.nx, cp.ny);
      const dx = x - pt.x;
      const dy = y - pt.y;
      if (dx * dx + dy * dy <= hitRadiusSq) {
        cp.hit = true;
        newlyHit += 1;
      }
    }

    if (newlyHit > 0) {
      spawnSparkles(x, y, activeColor);
      window.soundEngine.playTraceChime();

      const hitCount = checkpoints.filter((c) => c.hit).length;
      const ratio = hitCount / checkpoints.length;
      const pct = Math.min(100, Math.round((ratio / COMPLETION_THRESHOLD) * 100));
      progressFillEl.style.width = `${pct}%`;

      if (ratio >= COMPLETION_THRESHOLD) {
        triggerCompletion();
      }
    }
  }

  function buildSpeechSegments(item, kind) {
    // kind: 'intro' | 'speak' | 'celebrate'
    const enMap = { intro: item.introEn, speak: item.speakEn, celebrate: item.celebrateEn };
    const esMap = { intro: item.introEs, speak: item.speakEs, celebrate: item.celebrateEs };
    const segments = [];
    if (langMode === 'both' || langMode === 'en') {
      segments.push({ text: enMap[kind], lang: 'en-US' });
    }
    if (langMode === 'both' || langMode === 'es') {
      segments.push({ text: esMap[kind], lang: 'es-MX' });
    }
    return segments;
  }

  function updateWordDisplay(item) {
    if (!item) return;
    wordEmojiEl.textContent = item.emoji || item.glyph;
    if (item.kind === 'shape') {
      if (langMode === 'both') {
        wordTitleEl.textContent = `${item.label} · ${item.labelEs}`;
        wordSubtitleEl.textContent = item.subtitleEn;
      } else if (langMode === 'es') {
        wordTitleEl.textContent = item.labelEs;
        wordSubtitleEl.textContent = item.subtitleEs;
      } else {
        wordTitleEl.textContent = item.label;
        wordSubtitleEl.textContent = item.subtitleEn;
      }
    } else if (item.kind === 'number') {
      if (langMode === 'both') {
        wordTitleEl.textContent = `${item.label} · ${item.word} / ${item.wordEs}`;
        wordSubtitleEl.textContent = `${item.subtitleEn} · ${item.subtitleEs}`;
      } else if (langMode === 'es') {
        wordTitleEl.textContent = `Número ${item.label}`;
        wordSubtitleEl.textContent = item.wordEs;
      } else {
        wordTitleEl.textContent = `Number ${item.label}`;
        wordSubtitleEl.textContent = item.word;
      }
    } else {
      if (langMode === 'both') {
        wordTitleEl.textContent = `${item.label} · ${item.word} / ${item.wordEs}`;
        wordSubtitleEl.textContent = `${item.subtitleEn} · ${item.subtitleEs}`;
      } else if (langMode === 'es') {
        wordTitleEl.textContent = `Letra ${item.label}`;
        wordSubtitleEl.textContent = item.subtitleEs;
      } else {
        wordTitleEl.textContent = `Letter ${item.label}`;
        wordSubtitleEl.textContent = item.subtitleEn;
      }
    }
  }

  function updateLangButton() {
    const labels = { both: 'EN+ES', en: 'EN', es: 'ES' };
    langToggleBtn.textContent = labels[langMode] || 'EN+ES';
  }

  function triggerCompletion() {
    if (completedCurrent) return;
    completedCurrent = true;
    progressFillEl.style.width = '100%';
    progressStarEl.textContent = '★';
    progressStarEl.classList.add('earned');

    const item = currentItem();
    earnedIds.add(item.id);
    saveEarned();

    launchConfetti();
    window.soundEngine.playFanfare();

    // Show cheerful bilingual celebration banner
    celebrationEmoji.textContent = item.emoji || '🌟';
    if (item.kind === 'shape') {
      if (langMode === 'both') {
        celebrationText.textContent = `${item.label}! / ¡${item.labelEs}!`;
      } else if (langMode === 'es') {
        celebrationText.textContent = `¡Trazaste ${item.labelEs}!`;
      } else {
        celebrationText.textContent = `You traced a ${item.label}!`;
      }
    } else if (item.kind === 'number') {
      if (langMode === 'both') {
        celebrationText.textContent = `${item.label} — ${item.word} / ${item.wordEs}!`;
      } else if (langMode === 'es') {
        celebrationText.textContent = `¡Número ${item.wordEs}!`;
      } else {
        celebrationText.textContent = `You traced ${item.word}!`;
      }
    } else {
      if (langMode === 'both') {
        celebrationText.textContent = `${item.label} — ${item.word} / ${item.wordEs}!`;
      } else if (langMode === 'es') {
        celebrationText.textContent = `¡Letra ${item.label}! (${item.wordEs})`;
      } else {
        celebrationText.textContent = `You traced ${item.label}! (${item.word})`;
      }
    }
    celebrationBanner.classList.remove('hidden');

    // Repeat back what she traced in English and/or Spanish!
    setTimeout(() => {
      speakItemWithHighlight(item, 'celebrate');
    }, 320);
  }

  function speakItemWithHighlight(item, kind) {
    if (!item) return;
    wordPillBtn.classList.remove('speaking');
    void wordPillBtn.offsetWidth;
    wordPillBtn.classList.add('speaking');
    window.soundEngine.speakSequence(
      buildSpeechSegments(item, kind),
      () => wordPillBtn.classList.add('speaking'),
      () => wordPillBtn.classList.remove('speaking')
    );
  }

  // Load current item onto the board
  function loadCurrentItem(shouldSpeak = true) {
    const item = currentItem();
    if (!item) return;

    completedCurrent = false;
    userStrokes = [];
    sparkles = [];
    confettiPieces = [];
    window.soundEngine.resetChimeScale();

    buildCheckpoints(item);
    updateWordDisplay(item);

    progressFillEl.style.width = '0%';
    if (earnedIds.has(item.id)) {
      progressStarEl.textContent = '★';
      progressStarEl.classList.add('earned');
    } else {
      progressStarEl.textContent = '☆';
      progressStarEl.classList.remove('earned');
    }

    celebrationBanner.classList.add('hidden');
    render();

    if (shouldSpeak) {
      speakItemWithHighlight(item, 'intro');
    }
  }

  function clearDrawing(shouldSpeak = false) {
    window.soundEngine.playPop();
    loadCurrentItem(shouldSpeak);
  }

  function stepItem(delta) {
    window.soundEngine.playPop();
    const nextIdx = itemIndex + delta;
    if (nextIdx >= deck.length) {
      // Completed a full shuffled pass — reshuffle without repeating the last item
      const prevId = currentItem() ? currentItem().id : null;
      deck = buildShuffledDeck(prevId);
      itemIndex = 0;
    } else if (nextIdx < 0) {
      itemIndex = deck.length - 1;
    } else {
      itemIndex = nextIdx;
    }
    loadCurrentItem(true);
  }

  function shuffleNow() {
    window.soundEngine.playPop();
    const prevId = currentItem() ? currentItem().id : null;
    deck = buildShuffledDeck(prevId);
    itemIndex = 0;
    loadCurrentItem(true);
  }

  // Pointer Event Handlers (works smoothly for finger touch, stylus, and mouse)
  function getCanvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    window.soundEngine.unlock();
    if (isDrawing) return;

    isDrawing = true;
    activePointerId = e.pointerId;
    canvas.setPointerCapture(e.pointerId);

    const pt = getCanvasPoint(e);
    lastPoint = pt;
    rainbowHue = (rainbowHue + 12) % 360;

    userStrokes.push({
      color: activeColor,
      points: [{ x: pt.x, y: pt.y, hue: rainbowHue }]
    });

    checkTracingProgress(pt.x, pt.y);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing || e.pointerId !== activePointerId) return;
    e.preventDefault();

    const pt = getCanvasPoint(e);
    if (lastPoint) {
      const dx = pt.x - lastPoint.x;
      const dy = pt.y - lastPoint.y;
      if (dx * dx + dy * dy < 9) return; // skip tiny jitter
    }

    rainbowHue = (rainbowHue + 4) % 360;
    const stroke = userStrokes[userStrokes.length - 1];
    if (stroke) {
      stroke.points.push({ x: pt.x, y: pt.y, hue: rainbowHue });
    }
    lastPoint = pt;
    checkTracingProgress(pt.x, pt.y);
  });

  function endStroke(e) {
    if (!isDrawing || e.pointerId !== activePointerId) return;
    isDrawing = false;
    activePointerId = null;
    lastPoint = null;
  }

  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  // Surprise / Shuffle Button
  document.getElementById('btn-shuffle').addEventListener('click', () => {
    window.soundEngine.unlock();
    shuffleNow();
  });

  // Navigation & Speech Controls
  document.getElementById('btn-prev').addEventListener('click', () => {
    window.soundEngine.unlock();
    stepItem(-1);
  });

  document.getElementById('btn-next').addEventListener('click', () => {
    window.soundEngine.unlock();
    stepItem(1);
  });

  wordPillBtn.addEventListener('click', () => {
    window.soundEngine.unlock();
    const item = currentItem();
    if (item) speakItemWithHighlight(item, 'speak');
  });

  document.getElementById('btn-say-again').addEventListener('click', () => {
    window.soundEngine.unlock();
    const item = currentItem();
    if (item) speakItemWithHighlight(item, 'speak');
  });

  langToggleBtn.addEventListener('click', () => {
    window.soundEngine.unlock();
    window.soundEngine.playPop();
    const order = ['both', 'en', 'es'];
    langMode = order[(order.indexOf(langMode) + 1) % order.length];
    try {
      localStorage.setItem(LANG_STORAGE_KEY, langMode);
    } catch (_) {}
    updateLangButton();
    const item = currentItem();
    updateWordDisplay(item);
    speakItemWithHighlight(item, 'speak');
  });

  document.getElementById('btn-clear').addEventListener('click', () => {
    window.soundEngine.unlock();
    clearDrawing(false);
  });

  document.getElementById('btn-celebrate-again').addEventListener('click', () => {
    window.soundEngine.unlock();
    clearDrawing(true);
  });

  document.getElementById('btn-celebrate-next').addEventListener('click', () => {
    window.soundEngine.unlock();
    stepItem(1);
  });

  // Crayon Swatches
  document.querySelectorAll('.crayon-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.soundEngine.unlock();
      window.soundEngine.playPop();
      activeColor = btn.dataset.color;
      document.querySelectorAll('.crayon-swatch').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Sound Toggle
  document.getElementById('btn-sound-toggle').addEventListener('click', () => {
    const next = !window.soundEngine.enabled;
    window.soundEngine.setEnabled(next);
    iconSoundOn.classList.toggle('hidden', !next);
    iconSoundOff.classList.toggle('hidden', next);
    if (next) {
      window.soundEngine.unlock();
      window.soundEngine.playPop();
    }
  });

  // Picker Modal (jump to any shape, number, or letter)
  function openPicker() {
    window.soundEngine.unlock();
    window.soundEngine.playPop();

    pickerTitle.textContent = langMode === 'es' ? 'Elige Cualquiera' : 'Pick Any Shape, Number, or Letter';
    pickerGrid.innerHTML = '';

    const activeId = currentItem() ? currentItem().id : null;
    (window.TRACE_ALL_ITEMS || []).forEach((item) => {
      const btn = document.createElement('button');
      btn.className = 'picker-item' + (item.id === activeId ? ' active' : '');
      const star = earnedIds.has(item.id) ? '<span class="picker-item-star">⭐</span>' : '';
      const pickerLabel = item.kind === 'shape'
        ? (langMode === 'es' ? item.labelEs : item.label)
        : (langMode === 'es' ? item.wordEs : item.word);
      btn.innerHTML = `
        ${star}
        <span class="picker-item-glyph">${item.glyph}</span>
        <span class="picker-item-label">${pickerLabel}</span>
      `;
      btn.addEventListener('click', () => {
        window.soundEngine.playPop();
        const foundIdx = deck.findIndex((d) => d.id === item.id);
        if (foundIdx >= 0) {
          itemIndex = foundIdx;
        }
        pickerModal.classList.add('hidden');
        loadCurrentItem(true);
      });
      pickerGrid.appendChild(btn);
    });

    pickerModal.classList.remove('hidden');
  }

  document.getElementById('btn-picker').addEventListener('click', openPicker);
  document.getElementById('btn-picker-close').addEventListener('click', () => {
    pickerModal.classList.add('hidden');
  });
  pickerModal.addEventListener('click', (e) => {
    if (e.target === pickerModal) pickerModal.classList.add('hidden');
  });

  // Parent Screen Lock (Full Screen Lock & Kid Mode)
  const LOCK_PASS_KEY = 'trace-and-say-lock-pass-v1';
  const LOCK_STATE_KEY = 'trace-and-say-lock-state-v1';

  const appShell = document.querySelector('.app-shell');
  const btnLock = document.getElementById('btn-lock');
  const lockModal = document.getElementById('lock-modal');
  const lockSetupView = document.getElementById('lock-setup-view');
  const lockUnlockView = document.getElementById('lock-unlock-view');
  const lockSetupHint = document.getElementById('lock-setup-hint');
  const lockPasswordInput = document.getElementById('lock-password-input');
  const lockSetupError = document.getElementById('lock-setup-error');
  const btnChangePassword = document.getElementById('btn-change-password');

  const unlockPasswordInput = document.getElementById('unlock-password-input');
  const unlockError = document.getElementById('unlock-error');

  const screenLockOverlay = document.getElementById('screen-lock-overlay');
  const overlayPasswordInput = document.getElementById('overlay-password-input');
  const overlayLockError = document.getElementById('overlay-lock-error');

  let savedLockPass = '';
  let lockState = 'none'; // 'none' | 'kid' | 'full'
  try {
    savedLockPass = localStorage.getItem(LOCK_PASS_KEY) || '';
    const st = localStorage.getItem(LOCK_STATE_KEY);
    if ((st === 'kid' || st === 'full') && savedLockPass) {
      lockState = st;
    }
  } catch (_) {}

  function applyLockState() {
    appShell.classList.toggle('kid-locked', lockState === 'kid');
    btnLock.classList.toggle('is-locked', lockState !== 'none');
    screenLockOverlay.classList.toggle('hidden', lockState !== 'full');
    try {
      localStorage.setItem(LOCK_STATE_KEY, lockState);
    } catch (_) {}
  }

  function openLockModal() {
    window.soundEngine.unlock();
    window.soundEngine.playPop();
    lockSetupError.classList.add('hidden');
    unlockError.classList.add('hidden');

    if (lockState === 'kid') {
      lockSetupView.classList.add('hidden');
      lockUnlockView.classList.remove('hidden');
      unlockPasswordInput.value = '';
      lockModal.classList.remove('hidden');
      setTimeout(() => unlockPasswordInput.focus(), 80);
      return;
    }

    lockUnlockView.classList.add('hidden');
    lockSetupView.classList.remove('hidden');

    if (savedLockPass) {
      lockSetupHint.textContent = 'Choose how you want to lock the screen (using your saved password).';
      lockPasswordInput.classList.add('hidden');
      lockPasswordInput.value = '';
      btnChangePassword.classList.remove('hidden');
    } else {
      lockSetupHint.textContent = 'Create a password to unlock the screen later.';
      lockPasswordInput.classList.remove('hidden');
      lockPasswordInput.value = '';
      btnChangePassword.classList.add('hidden');
    }

    lockModal.classList.remove('hidden');
    if (!savedLockPass) {
      setTimeout(() => lockPasswordInput.focus(), 80);
    }
  }

  function engageLock(targetMode) {
    if (!savedLockPass || !lockPasswordInput.classList.contains('hidden')) {
      const entered = lockPasswordInput.value.trim();
      if (!entered) {
        lockSetupError.textContent = 'Please enter a password first.';
        lockSetupError.classList.remove('hidden');
        lockPasswordInput.focus();
        return;
      }
      savedLockPass = entered;
      try {
        localStorage.setItem(LOCK_PASS_KEY, savedLockPass);
      } catch (_) {}
    }

    lockState = targetMode;
    lockModal.classList.add('hidden');
    overlayPasswordInput.value = '';
    overlayLockError.classList.add('hidden');
    applyLockState();
  }

  function attemptUnlock(inputEl, errorEl) {
    const entered = inputEl.value.trim();
    if (entered === savedLockPass) {
      window.soundEngine.playPop();
      lockState = 'none';
      inputEl.value = '';
      errorEl.classList.add('hidden');
      lockModal.classList.add('hidden');
      applyLockState();
    } else {
      errorEl.classList.remove('hidden');
      inputEl.value = '';
      inputEl.focus();
    }
  }

  btnLock.addEventListener('click', openLockModal);
  document.getElementById('btn-lock-close').addEventListener('click', () => {
    lockModal.classList.add('hidden');
  });
  lockModal.addEventListener('click', (e) => {
    if (e.target === lockModal) lockModal.classList.add('hidden');
  });

  document.getElementById('btn-lock-fullscreen').addEventListener('click', () => engageLock('full'));
  document.getElementById('btn-lock-kidmode').addEventListener('click', () => engageLock('kid'));

  btnChangePassword.addEventListener('click', () => {
    lockSetupHint.textContent = 'Enter a new password:';
    lockPasswordInput.classList.remove('hidden');
    lockPasswordInput.value = '';
    btnChangePassword.classList.add('hidden');
    lockPasswordInput.focus();
  });

  document.getElementById('btn-confirm-unlock').addEventListener('click', () => {
    attemptUnlock(unlockPasswordInput, unlockError);
  });
  unlockPasswordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') attemptUnlock(unlockPasswordInput, unlockError);
  });

  document.getElementById('btn-overlay-unlock').addEventListener('click', () => {
    attemptUnlock(overlayPasswordInput, overlayLockError);
  });
  overlayPasswordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') attemptUnlock(overlayPasswordInput, overlayLockError);
  });

  applyLockState();

  // Handle hardware/gesture Back button inside Android APK (prevents toddlers exiting during Parent Lock)
  window.__handleAndroidBack = function () {
    if (lockState === 'full' || lockState === 'kid') {
      if (!lockModal.classList.contains('hidden')) {
        lockModal.classList.add('hidden');
      }
      return true; // Consume back press while screen lock / kid mode is active
    }
    if (!lockModal.classList.contains('hidden')) {
      lockModal.classList.add('hidden');
      return true;
    }
    if (!pickerModal.classList.contains('hidden')) {
      pickerModal.classList.add('hidden');
      return true;
    }
    return false;
  };

  // Register Service Worker for offline PWA support & auto-refresh when updated (web only)
  if ('serviceWorker' in navigator && window.location.hostname !== 'appassets.androidplatform.net') {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        reg.update().catch(() => {});
      }).catch(() => {});
    });
  }

  // Initialize ResizeObserver + App
  updateLangButton();
  const ro = new ResizeObserver(() => resizeCanvases());
  ro.observe(paperBoard);
  resizeCanvases();
  loadCurrentItem(false); // Wait for first tap on mobile before speaking, or tap Say It!
  animFrameId = requestAnimationFrame(animationLoop);
})();
