// 9생활관 org 배너 렌더러 (2560×800 PNG)
// 바탕(assets/banner-base.png)에는 인식표·타이틀·MISSION LOG 라벨·위장 무늬만 있다.
// 태그라인은 config.tagline, 트랙과 노드는 config.ops / config.next로 그린다. 수치는 2026-11-16 원본 배너에서 잰 값.
// 사용: renderBanner(canvas, config, { base: banner-base.png, stamp: stamp-complete.png }) → 경고 목록
(function (root) {
  const B = {
    W: 2560, H: 800,
    trackTop: 600, trackH: 8, cy: 603.5,
    x0: 168, x1: 2391.5,                 // 첫 노드(OP-01)와 마지막 노드(다음 작전) 중심
    gold: '#E0B43A', goldHalo: 'rgba(224,180,58,0.19)',
    muted: '#6E7656',                    // 점선, 빈 마름모
    title: '#EFEAD8', note: '#C8BE96', code: '#9FA585',
    font: '"Noto Sans KR", sans-serif',
    stamp: { w: 315, h: 149, dx: 480, y: 444 },
    tagline: { x: 472, y: 398, size: 45.5, maxW: 1520 },   // 색은 note. 제목 '9생활관' 아래, 오른쪽 위장 무늬 앞까지
    gloss: { x: 1144, y: 281, size: 60 },
  };

  // 한자(중국어 간체 포함)는 Noto Sans KR에 없는 글자가 있어 SC 글꼴로 따로 그린다.
  const SC = '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", "Noto Sans KR", sans-serif';
  const HAN = new RegExp('[\\u3400-\\u9fff\\uf900-\\ufaff]');
  function runs(t) {
    const out = []; let cur = '', han = null;
    for (const ch of t) { const h = HAN.test(ch); if (han === null || h === han) { cur += ch; han = h; } else { out.push([cur, han]); cur = ch; han = h; } }
    if (cur) out.push([cur, han]); return out;
  }
  function fillMixed(x, t, X, Y, weight, size, align) {
    let w = 0; for (const [r, h] of runs(t)) { x.font = weight + ' ' + size + 'px ' + (h ? SC : B.font); w += x.measureText(r).width; }
    let cx = align === 'center' ? X - w / 2 : X; const prev = x.textAlign; x.textAlign = 'left';
    for (const [r, h] of runs(t)) { x.font = weight + ' ' + size + 'px ' + (h ? SC : B.font); x.fillText(r, cx, Y); cx += x.measureText(r).width; }
    x.textAlign = prev; return w;
  }

  function diamond(x, cx, cy, r) {
    x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.closePath();
  }

  function codeLine(x, code, note, X, baseline, align) {
    x.font = '900 31px ' + B.font; x.letterSpacing = '3px';
    const cw = x.measureText(code).width;
    x.letterSpacing = '0px'; x.font = '400 37px ' + B.font;
    const nw = x.measureText(note).width;
    const total = cw + 24 + nw;
    const start = align === 'center' ? X - total / 2 : X;
    x.textAlign = 'left';
    x.font = '900 31px ' + B.font; x.letterSpacing = '3px'; x.fillStyle = B.code; x.fillText(code, start, baseline);
    x.letterSpacing = '0px'; x.font = '400 37px ' + B.font; x.fillStyle = B.note; x.fillText(note, start + cw + 24, baseline);
    return start + total;
  }

  function renderBanner(canvas, cfg, assets) {
    canvas.width = B.W; canvas.height = B.H;
    const x = canvas.getContext('2d');
    x.drawImage(assets.base, 0, 0);
    const n = cfg.ops.length + 1;
    const xs = Array.from({ length: n }, (_, i) => B.x0 + (B.x1 - B.x0) * i / (n - 1));
    const warnings = [];

    if (cfg.tagline) {
      x.textAlign = 'left'; x.letterSpacing = '0px'; x.fillStyle = B.note;
      const tw = fillMixed(x, cfg.tagline, B.tagline.x, B.tagline.y, 400, B.tagline.size, 'left');
      if (tw > B.tagline.maxW) warnings.push('태그라인이 깁니다 (' + Math.round(tw) + 'px > ' + B.tagline.maxW + 'px). 줄이세요.');
    }

    // 번역 배너용: 제목 '9생활관' 오른쪽에 뜻을 적는다
    if (cfg.gloss) { x.fillStyle = B.note; fillMixed(x, cfg.gloss, B.gloss.x, B.gloss.y, 700, B.gloss.size, 'left'); }

    // 트랙: 완료한 작전끼리는 금색 실선, 마지막 완료 → 다음 작전은 점선
    for (let i = 0; i < n - 1; i++) {
      if (i < n - 2) { x.fillStyle = B.gold; x.fillRect(xs[i], B.trackTop, xs[i + 1] - xs[i], B.trackH); }
      else { x.fillStyle = B.muted; for (let X = xs[i] + 30; X < xs[i + 1] - 24; X += 24) x.fillRect(X, B.trackTop, Math.min(16, xs[i + 1] - 24 - X), B.trackH); }
    }

    cfg.ops.forEach((op, i) => {
      const cx = xs[i];
      x.fillStyle = B.goldHalo; x.beginPath(); diamond(x, cx, B.cy, 50); x.fill();
      x.fillStyle = B.gold; x.beginPath(); diamond(x, cx, B.cy, 33); x.fill();
      x.textAlign = 'left'; x.letterSpacing = '0px';
      x.fillStyle = B.title; const tw = fillMixed(x, op.title, cx + 1, 709, 700, 42, 'left');
      const end = Math.max(cx + 1 + tw, codeLine(x, op.code, op.note, cx + 1, 764, 'left'));
      const limit = (i + 1 < n - 1) ? xs[i + 1] - 60 : xs[i + 1] - 200;
      if (end > limit) warnings.push(op.code + ' 글자가 다음 노드와 겹칩니다 (' + Math.round(end) + ' > ' + Math.round(limit) + '). note를 줄이세요.');
      if (op.stamp && assets.stamp) {
        let sx = cx + B.stamp.dx;
        sx = Math.min(sx, xs[i + 1] - 70 - B.stamp.w);
        x.drawImage(assets.stamp, sx, B.stamp.y);
      }
    });

    // 다음 작전: 빈 마름모 + 가운데 정렬 라벨
    const cx = xs[n - 1];
    x.fillStyle = B.muted; x.beginPath(); diamond(x, cx, B.cy, 23); diamond(x, cx, B.cy, 23 - 8 * Math.SQRT2); x.fill('evenodd');
    x.textAlign = 'center'; x.letterSpacing = '0px';
    x.fillStyle = B.title; fillMixed(x, cfg.next.title, cx, 702, 700, 42, 'center');
    codeLine(x, cfg.next.code, cfg.next.note, cx, 755, 'center');
    x.textAlign = 'left';
    return warnings;
  }

  root.NineBanner = { renderBanner, tokens: B };
})(typeof window !== 'undefined' ? window : globalThis);
