// 9생활관 프로젝트 카드 렌더러 (1280×640 PNG)
// 수치는 profile/greenbus-card.png(첫 카드)에서 픽셀 단위로 잰 값이다. 카드마다 바꾸지 말 것.
// 사용: renderCard(canvas, config, { screen: 이미지, mark: team-mark.png })
(function (root) {
  const T = {
    W: 1280, H: 640,
    bg: '#1F3A2E',
    cream: '#F7F5EE',      // 제목·부제
    sage: '#B9C7BD',       // 설명·타임라인 라벨
    chipText: '#DDE5DF',
    chipStroke: '#55695E',
    accent: '#D9661F',     // 배지·타임라인 (카드 시리즈 공통, 프로젝트마다 바꾸지 않는다)
    white: '#FFFFFF',
    bezel: '#0F1F18',
    font: '"Noto Sans KR", sans-serif',
  };

  // 한자(중국어 간체 포함)는 Noto Sans KR에 없는 글자가 있어 SC 글꼴로 따로 그린다. (예: 济州绿巴의 绿)
  const SC = '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", "Noto Sans KR", sans-serif';
  const HAN = new RegExp('[\\u3400-\\u9fff\\uf900-\\ufaff]');
  function runs(t) {
    const out = []; let cur = '', han = null;
    for (const ch of t) { const h = HAN.test(ch); if (han === null || h === han) { cur += ch; han = h; } else { out.push([cur, han]); cur = ch; han = h; } }
    if (cur) out.push([cur, han]); return out;
  }
  function fillMixed(x, t, X, Y, weight, size) {
    let cx = X;
    for (const [r, h] of runs(t)) { x.font = weight + ' ' + size + 'px ' + (h ? SC : T.font); x.fillText(r, cx, Y); cx += x.measureText(r).width; }
  }

  const ICONS = {
    trophy(x, cx, cy) {
      x.beginPath();
      x.moveTo(cx - 7, cy - 8); x.lineTo(cx + 7, cy - 8); x.lineTo(cx + 6, cy - 1);
      x.quadraticCurveTo(cx, cy + 5, cx - 6, cy - 1); x.closePath(); x.fill();
      x.fillRect(cx - 1.5, cy + 2, 3, 4); x.fillRect(cx - 5, cy + 6, 10, 2.5);
    },
    cart(x, cx, cy) {
      x.lineWidth = 2.2; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath();
      x.moveTo(cx - 10, cy - 8); x.lineTo(cx - 6, cy - 8); x.lineTo(cx - 3, cy + 3);
      x.lineTo(cx + 8, cy + 3); x.lineTo(cx + 10, cy - 4); x.lineTo(cx - 5, cy - 4);
      x.stroke();
      x.beginPath(); x.arc(cx - 1.5, cy + 7.5, 1.9, 0, 7); x.arc(cx + 6.5, cy + 7.5, 1.9, 0, 7); x.fill();
    },
    flag(x, cx, cy) {
      x.fillRect(cx - 7, cy - 9, 2.4, 19);
      x.beginPath(); x.moveTo(cx - 5, cy - 9); x.lineTo(cx + 8, cy - 5); x.lineTo(cx - 5, cy); x.closePath(); x.fill();
    },
  };

  function rr(x, X, Y, w, h, r) {
    x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
    x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  }

  function drawBadge(x, cfg) {
    x.font = '700 21.25px ' + T.font;
    const tw = x.measureText(cfg.text).width;
    const w = 51 + tw + 19;                       // 아이콘 영역 51, 오른쪽 여백 19
    x.fillStyle = T.accent; rr(x, 80, 78, w, 44, 22); x.fill();
    x.fillStyle = T.white; x.strokeStyle = T.white;
    (ICONS[cfg.icon] || ICONS.flag)(x, 109, 100);
    x.font = '700 21.25px ' + T.font; x.fillText(cfg.text, 131, 108);
  }

  function drawChips(x, chips) {
    x.font = '500 18px ' + T.font;
    let X = 80;
    for (const c of chips) {
      const w = Math.round(x.measureText(c).width) + 32;
      x.strokeStyle = T.chipStroke; x.lineWidth = 1.5; rr(x, X + 0.75, 439.75, w - 1.5, 36.5, 7); x.stroke();
      x.fillStyle = T.chipText; x.fillText(c, X + 16, 465);
      X += w + 11;
    }
  }

  function drawTimeline(x, steps) {
    const xs = [79.5, 266.17, 452.83, 639.5], y = 567.5;
    x.fillStyle = T.accent; x.fillRect(79.5, 566, 560, 4);
    x.font = '400 17px ' + T.font; x.textAlign = 'center';
    steps.forEach((s, i) => {
      if (i === steps.length - 1) {
        x.fillStyle = 'rgba(217,102,31,0.32)'; x.beginPath(); x.arc(xs[i], y, 19, 0, 7); x.fill();
        x.fillStyle = T.accent; x.beginPath(); x.arc(xs[i], y, 12, 0, 7); x.fill();
      } else {
        x.fillStyle = T.white; x.beginPath(); x.arc(xs[i], y, 10, 0, 7); x.fill();
      }
      x.fillStyle = T.sage; x.fillText(s, xs[i], 605);
    });
    x.textAlign = 'left';
  }

  // 오른쪽 기기: 'monitor' (웹 데모). 16:9 시연 캡처를 화면에 그대로 채운다.
  // 크기는 그린버스 카드의 폰 묶음과 같은 높이감에 맞췄다.
  function drawMonitor(x, img) {
    const sx = 628, sy = 104, sw = 600, sh = 338, b = 8, chin = 24;
    x.save();
    x.shadowColor = 'rgba(0,0,0,0.38)'; x.shadowBlur = 48; x.shadowOffsetY = 18;
    x.fillStyle = '#1A2D24';
    x.beginPath(); x.moveTo(906, 466); x.lineTo(950, 466); x.lineTo(958, 524); x.lineTo(898, 524); x.closePath(); x.fill();
    rr(x, 838, 522, 180, 12, 6); x.fill();
    x.fillStyle = T.bezel; rr(x, sx - b, sy - b, sw + 2 * b, sh + b + chin, 14); x.fill();
    x.restore();
    x.fillStyle = '#26392F'; x.beginPath(); x.arc(928, sy + sh + chin / 2, 3, 0, 7); x.fill();
    x.save(); rr(x, sx, sy, sw, sh, 3); x.clip();
    if (img) {
      const r = Math.max(sw / img.width, sh / img.height), w = img.width * r, h = img.height * r;
      x.imageSmoothingQuality = 'high';
      x.drawImage(img, sx + (sw - w) / 2, sy + (sh - h) / 2, w, h);
    } else { x.fillStyle = '#FFFFFF'; x.fillRect(sx, sy, sw, sh); }
    x.restore();
  }

  // 번역 카드용: 이미 만든 카드(underlay)에서 글이 없는 오른쪽(기기·팀 마크)만 가져온다. 왼쪽 글은 새로 그린다.
  function drawUnderlay(x, img) {
    x.drawImage(img, 546, 0, 734, 546, 546, 0, 734, 546);
    x.drawImage(img, 692, 546, 588, 94, 692, 546, 588, 94);   // 타임라인 마지막 라벨(x 688까지)은 뺀다
  }

  function renderCard(canvas, cfg, assets = {}) {
    canvas.width = T.W; canvas.height = T.H;
    const x = canvas.getContext('2d');
    x.textBaseline = 'alphabetic';
    x.fillStyle = T.bg; x.fillRect(0, 0, T.W, T.H);

    if (cfg.device === 'monitor') drawMonitor(x, assets.screen);
    else if (assets.underlay) drawUnderlay(x, assets.underlay);

    drawBadge(x, cfg.badge);
    x.fillStyle = T.cream;
    fillMixed(x, cfg.title, 80, 248, 900, cfg.titleSize || 105);   // titleSize는 번역 카드에서 긴 제목이 기기에 닿을 때만
    fillMixed(x, cfg.subtitle, 80, 308, 700, 37);
    x.fillStyle = T.sage; x.font = '400 23.7px ' + T.font;
    cfg.description.slice(0, 2).forEach((l, i) => x.fillText(l, 80, 365 + 38 * i));
    drawChips(x, cfg.chips.slice(0, 3));
    drawTimeline(x, cfg.steps.slice(0, 4));
    if (assets.mark) x.drawImage(assets.mark, 1100, 562);   // team-mark.png (150×56)
    return canvas;
  }

  root.NineCard = { renderCard, tokens: T };
})(typeof window !== 'undefined' ? window : globalThis);
