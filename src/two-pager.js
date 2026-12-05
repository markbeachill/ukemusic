// The Stage copy fitted to pages (4.54), for a music stand with no page to turn. Runs in the page
// that prints it (main.js renderPdf, printStyle 'stage2' or 5.7 'stage1'): main.js runs this file
// there, then calls UkeTwoPager.fit(...).
//
// The document holds the song more than once (renderer: twoPagerDocument): each version is a
// <div class="tp-variant" data-cols="1|2" data-once="0|1" data-chords="own|in">, the same song
// laid out for one column or two, with every chorus or repeated choruses as "as before", and
// (5.7, one page only) with the chords in the words. fit() tries these in order and keeps the
// first that fits (stepsFor):
//   1. one column, the usual spacing, the text as big as it will go (down to the smallest size);
//   2. one column, the gaps closed up (blank lines gone, less space between parts);
//   3. two columns a page, gaps closed;
//   4. the same with repeated choruses printed once (if the song has any), one column then two;
//   one page only (5.7):
//   5. the chords in the words, rather than above them;
//   6. smaller chord shapes;
//   7. the part names as small labels in the margin, rather than a line of their own;
//   8. still too long: the text below the smallest size (down to floorPx), and small: true.
// "2 pages" (5.7) is the biggest text on two pages or fewer; before 5.7 the two-page copy went on
// one page whenever it could at the smallest size, which could make the text smaller than needed.
// At each step the text is the biggest size, in half-pixel steps, that fits. A part (verse,
// chorus…) is never split across columns or pages unless it's taller than a whole column.
// 5.12: the page filled. The text may now grow past the Stage size (up to growPx) as long as no
// line breaks that didn't already (a long line wrapping, a row of chords too wide for the
// column); then whatever room is left on the page goes between the lines and the parts, so the
// copy reaches the bottom margin rather than stopping part-way down.
//   -> { cols, once, spacing, px, pages, fits, limit, chordsIn, diagrams, headings, small, spread }
(function (root) {
  const GUTTER = 22; // between the two columns (px)

  // The blocks a version is made of: what comes before the first part (title, chord shapes,
  // strum) spans the page at the top of page 1; then each part; then the shorthand key, if any.
  function blocksOf(variant) {
    const head = [];
    const parts = [];
    let seenPart = false;
    for (const el of [...variant.children]) {
      if (el.matches('.song-section')) { seenPart = true; parts.push(el); } else if (!seenPart) head.push(el); else parts.push(el);
    }
    return { head, parts };
  }

  // How tall each element is, laid out in a column this wide (with its margins)
  function heights(nodes, width, probe) {
    probe.style.width = `${width}px`;
    probe.replaceChildren(...nodes.map((n) => n.cloneNode(true)));
    const out = [];
    let last = probe.getBoundingClientRect().top;
    // the space each one takes, margins and all, measured from one to the next
    const marker = document.createElement('div');
    marker.style.cssText = 'height:0;margin:0;padding:0;clear:both';
    probe.append(marker);
    const kids = [...probe.children];
    // 5.12: one that isn't shown (display: none, as blank lines are once the gaps are closed)
    // takes no room; its box is all zeros, which used to throw the measure out by a page
    const shown = (el) => el === marker || el.getClientRects().length > 0;
    for (let i = 0; i < kids.length - 1; i += 1) {
      if (!shown(kids[i])) { out.push(0); continue; }
      let j = i + 1;
      while (!shown(kids[j])) j += 1;
      const next = kids[j].getBoundingClientRect().top;
      out.push(Math.max(0, next - last));
      last = next;
    }
    return out;
  }

  // A part taller than a column is split between its lines (its heading stays with the first)
  function splitPart(part, width, colH, probe) {
    const lines = [...part.children];
    const hs = heights(lines, width, probe);
    const pieces = [];
    let cur = [];
    let h = 0;
    lines.forEach((line, i) => {
      if (cur.length && h + hs[i] > colH && !(cur.length === 1 && cur[0].matches('h2, h3, .section'))) {
        pieces.push(cur); cur = []; h = 0;
      }
      cur.push(line); h += hs[i];
    });
    if (cur.length) pieces.push(cur);
    return pieces.map((nodes) => {
      const piece = part.cloneNode(false);
      piece.classList.add('tp-piece');
      piece.append(...nodes.map((n) => n.cloneNode(true)));
      return piece;
    });
  }

  /** Lay a version out in pages: [{ head: [nodes], cols: [[nodes]...] }] */
  function pack(variant, { W, H, cols, probe }) {
    const { head, parts } = blocksOf(variant);
    const colW = cols === 2 ? Math.floor((W - GUTTER) / 2) : W;
    const headH = head.length ? heights(head, W, probe).reduce((a, b) => a + b, 0) : 0;
    let blocks = parts.map((p) => p.cloneNode(true));
    let hs = heights(blocks, colW, probe);
    // split anything taller than a whole column
    const fullH = H;
    const out = [];
    blocks.forEach((b, i) => {
      if (hs[i] > fullH - 4 && b.matches('.song-section')) for (const piece of splitPart(b, colW, fullH - 8, probe)) out.push(piece);
      else out.push(b);
    });
    blocks = out;
    hs = heights(blocks, colW, probe);
    const pages = [];
    let page = { head: head.map((n) => n.cloneNode(true)), cols: [[]], room: H - headH };
    let colRoom = page.room;
    pages.push(page);
    const queue = blocks.map((b, i) => [b, hs[i]]);
    while (queue.length) {
      let [b, h] = queue.shift();
      if (h > colRoom && page.cols[page.cols.length - 1].length) {
        // 5.12: a long part (over a third of a column: a song with few headings has long ones)
        // starts in the room that's left and goes on in the next column, rather than leaving
        // that room empty; a short part keeps together
        const split = h > H * LONG_PART && b.matches('.song-section') ? splitAt(b, colW, colRoom, probe) : null;
        if (split) {
          page.cols[page.cols.length - 1].push(split.first);
          colRoom = 0;
          [b, h] = [split.rest, heights([split.rest], colW, probe)[0]];
        }
        if (page.cols.length < cols) { page.cols.push([]); colRoom = page.room; } else {
          page = { head: [], cols: [[]], room: H };
          pages.push(page);
          colRoom = H;
        }
        if (split && h > colRoom) { queue.unshift([b, h]); continue; }
      }
      page.cols[page.cols.length - 1].push(b);
      colRoom -= h;
    }
    return { pages, colW };
  }

  // 5.12: a part may break between its lines when it's taller than this share of a column
  const LONG_PART = 0.35;

  // 5.12: a part split so its first piece fits in `room`: { first, rest }, or null when fewer
  // than two lines (besides its heading) would fit on either side
  function splitAt(part, width, room, probe) {
    const lines = [...part.children];
    const piece = (nodes, i) => {
      const el = part.cloneNode(false);
      el.classList.add('tp-piece');
      if (i) el.classList.add('tp-rest');
      el.append(...nodes.map((n) => n.cloneNode(true)));
      return el;
    };
    const visible = (nodes) => nodes.filter((n) => !n.matches('h2, h3, .section') && n.textContent.trim()).length;
    // the most lines whose piece (margins and all) fits the room
    const fits = (k) => heights([piece(lines.slice(0, k), 0)], width, probe)[0] <= room;
    let lo = 0;
    let hi = lines.length - 1;
    while (hi > 1 && visible(lines.slice(hi)) < 2) hi -= 1;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (fits(mid)) lo = mid; else hi = mid - 1;
    }
    if (lo < 2 || visible(lines.slice(0, lo)) < 2) return null;
    return { first: piece(lines.slice(0, lo), 0), rest: piece(lines.slice(lo), 1) };
  }

  // 5.7: the levers a step pulls: spacing ('normal' | 'tight'), the chord shapes ('normal' |
  // 'small') and the part names ('normal' | 'labels': small, sideways in the margin)
  // (the chords in the words: the Stage format's CSS goes by <html data-stage-format>, so that
  // changes to 'compact' with them, and back)
  let ownFormat;
  function setSize(px, step) {
    const d = document.documentElement.dataset;
    if (ownFormat === undefined) ownFormat = d.stageFormat || '';
    if (ownFormat) d.stageFormat = step.chords === 'in' ? 'compact' : ownFormat;
    document.documentElement.style.setProperty('--stage-size', `${px}px`);
    d.tpSpacing = step.spacing;
    d.tpDiagrams = step.diagrams || 'normal';
    d.tpHeadings = step.headings || 'normal';
    document.documentElement.style.setProperty('--tp-spread', '0');
  }

  // 5.12: how many lines break, laid out at the size set now: each line of words that runs onto a
  // second row, and each row of chords (a table, a tab block) wider than its column
  function breaksIn(variant, colW, probe) {
    probe.style.width = `${colW}px`;
    probe.replaceChildren(...blocksOf(variant).parts.map((n) => n.cloneNode(true)));
    let n = 0;
    for (const el of probe.querySelectorAll('.inline-line, .lyric-line, .lyrics')) {
      const h = el.getBoundingClientRect().height;
      if (!h) continue;
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
      n += Math.max(0, Math.round(h / lh) - 1);
    }
    for (const el of probe.querySelectorAll('table, pre, .tab-block')) if (el.getBoundingClientRect().width > colW + 1) n += 1;
    return n;
  }

  /**
   * The steps to try, in order, for a page limit. Two pages (and before 5.7, both): the usual
   * spacing, gaps closed, two columns, repeated choruses once. 5.7, one page: then the chords in
   * the words, then smaller chord shapes, then the part names as small labels in the margin.
   */
  function stepsFor(limit, { hasOnce, hasIn }) {
    const steps = [
      { cols: 1, once: '0', spacing: 'normal' },
      { cols: 1, once: '0', spacing: 'tight' },
      { cols: 2, once: '0', spacing: 'tight' }
    ];
    if (hasOnce) steps.push({ cols: 1, once: '1', spacing: 'tight' }, { cols: 2, once: '1', spacing: 'tight' });
    if (limit !== 1) return steps.map((s) => ({ chords: 'own', ...s }));
    const once = hasOnce ? '1' : '0';
    const chords = hasIn ? 'in' : 'own';
    if (hasIn) steps.push({ cols: 1, once, spacing: 'tight', chords }, { cols: 2, once, spacing: 'tight', chords });
    for (const cols of [1, 2]) steps.push({ cols, once, spacing: 'tight', chords, diagrams: 'small' });
    for (const cols of [1, 2]) steps.push({ cols, once, spacing: 'tight', chords, diagrams: 'small', headings: 'labels' });
    return steps.map((s) => ({ chords: 'own', ...s }));
  }

  /**
   * fit({ W, H, minPx, maxPx, pages, floorPx })
   *   pages 2 (5.7: "Stage PDF, 2 pages"): the biggest text that goes on two pages or fewer
   *   pages 1 (5.7: "Stage PDF, 1 page"): always one page; past every lever the text goes below
   *           minPx (down to floorPx), and small says so
   */
  function fit({ W, H, minPx = 16, maxPx = 20, pages: limit = 2, floorPx = 8, growPx = maxPx, spreadEm = 0.6 } = {}) {
    ownFormat = undefined;
    const variants = [...document.querySelectorAll('.tp-variant')];
    const probe = document.createElement('div');
    probe.className = 'tp-probe';
    document.body.append(probe);
    const chordsOf = (v) => v.dataset.chords || 'own';
    const find = (step) => variants.find((v) => Number(v.dataset.cols) === step.cols && v.dataset.once === step.once && chordsOf(v) === step.chords) || null;
    const hasOnce = variants.some((v) => v.dataset.once === '1');
    const hasIn = variants.some((v) => chordsOf(v) === 'in');
    const steps = stepsFor(limit, { hasOnce, hasIn });
    const pagesAt = (step, px) => {
      setSize(px, step);
      return pack(find(step), { W, H, cols: step.cols, probe }).pages.length;
    };
    // the biggest text (half-pixel steps) from lo to hi at which a step goes on `limit` pages
    const biggest = (step, lo, hi, n) => {
      if (pagesAt(step, hi) <= n) return hi;
      while (hi - lo > 0.5) {
        const mid = Math.round(((lo + hi) / 2) * 2) / 2;
        if (pagesAt(step, mid) <= n) lo = mid; else hi = mid;
      }
      return lo;
    };
    // 5.12: the biggest text from px up to growPx that still goes on n pages with no more lines
    // broken than at px
    const colWOf = (step) => (step.cols === 2 ? Math.floor((W - GUTTER) / 2) : W);
    // the top of the page (title, chord shapes, strum): what's taller for its size than at the
    // start has broken onto another line
    const headShape = (step, size) => {
      setSize(size, step);
      const { head } = blocksOf(find(step));
      return head.length ? heights(head, W, probe).map((h) => h / size) : [];
    };
    const grow = (step, px, n) => {
      const head0 = headShape(step, px);
      setSize(px, step);
      const base = breaksIn(find(step), colWOf(step), probe);
      const headOk = (size) => headShape(step, size).every((r, i) => r <= head0[i] * 1.06 + 0.5 / size);
      const ok = (size) => headOk(size) && pagesAt(step, size) <= n && breaksIn(find(step), colWOf(step), probe) <= base;
      let lo = px;
      let hi = growPx;
      if (ok(hi)) return hi;
      while (hi - lo > 0.5) {
        const mid = Math.round(((lo + hi) / 2) * 2) / 2;
        if (ok(mid)) lo = mid; else hi = mid;
      }
      return lo;
    };
    // The first layout (in the order above) that fits on `n` pages at the smallest size, with
    // the biggest text that still fits
    const fitIn = (n) => {
      for (const step of steps) {
        if (!find(step)) continue;
        if (pagesAt(step, minPx) > n) continue;
        let px = biggest(step, minPx, maxPx, n);
        // 5.12: room to spare at the Stage size: bigger still, while no line breaks that didn't
        if (px >= maxPx && growPx > maxPx) px = grow(step, px, n);
        return { ...step, px };
      }
      return null;
    };
    let chosen = fitIn(limit);
    let small = false;
    if (!chosen && limit === 1) {
      // 5.7: one page whatever it takes: every lever, then text below the smallest size
      let best = null;
      for (const step of steps.slice(-2)) {
        if (!find(step) || pagesAt(step, floorPx) > 1) continue;
        const px = biggest(step, floorPx, minPx, 1);
        if (!best || px > best.px) best = { ...step, px };
      }
      if (best) { chosen = best; small = true; }
    }
    if (!chosen) {
      // too long even at the smallest size: the fewest pages
      let best = null;
      const px = limit === 1 ? floorPx : minPx;
      for (const step of steps) {
        if (!find(step)) continue;
        const n = pagesAt(step, px);
        if (!best || n < best.n) best = { ...step, px, n };
      }
      chosen = best;
      small = limit === 1;
    }
    setSize(chosen.px, chosen);
    // 5.12: the room left at the foot of the page shared out between the lines (--tp-spread: a
    // gap under each line, as a share of the text size), as much as keeps the same number of
    // pages: on two pages, parts move over to the second page as the first one opens out
    let spread = 0;
    if (spreadEm > 0) {
      const layoutOf = (em) => {
        document.documentElement.style.setProperty('--tp-spread', String(em));
        const { pages: ps } = pack(find(chosen), { W, H, cols: chosen.cols, probe });
        // one column: the same number of pages; two: the same number of columns used, too
        return ps.length * 10 + ps[ps.length - 1].cols.length;
      };
      const want = layoutOf(0);
      let lo = 0;
      let hi = spreadEm;
      if (layoutOf(hi) === want) lo = hi;
      else while (hi - lo > 0.02) {
        const mid = (lo + hi) / 2;
        if (layoutOf(mid) === want) lo = mid; else hi = mid;
      }
      spread = Math.floor(lo * 100) / 100;
      document.documentElement.style.setProperty('--tp-spread', String(spread));
    }
    const { pages, colW } = pack(find(chosen), { W, H, cols: chosen.cols, probe });
    probe.remove();
    // the pages themselves, in place of the versions
    const book = document.createElement('div');
    book.className = 'tp-book';
    for (const p of pages) {
      const el = document.createElement('div');
      el.className = 'tp-page';
      el.style.height = `${H}px`;
      if (p.head.length) {
        const head = document.createElement('div');
        head.className = 'tp-head';
        head.append(...p.head);
        el.append(head);
      }
      const row = document.createElement('div');
      row.className = `tp-cols tp-cols-${chosen.cols}`;
      row.style.gap = `${GUTTER}px`;
      for (const c of p.cols) {
        const col = document.createElement('div');
        col.className = 'tp-col';
        col.style.width = `${colW}px`;
        col.append(...c);
        row.append(col);
      }
      el.append(row);
      book.append(el);
    }
    for (const v of variants) v.remove();
    document.body.append(book);
    // anything wider than its column (a strum box, a long tab line) is scaled down to fit it
    // (5.12: and a strum box at the top of the page wider than the page, now the text can grow)
    for (const col of book.querySelectorAll('.tp-col, .tp-head')) {
      const room = col.matches('.tp-head') ? W : colW;
      for (const el of col.querySelectorAll('.strum-box, pre, table, .tab-block')) {
        const w = el.getBoundingClientRect().width;
        if (w > room + 1) el.style.zoom = String(Math.max(0.5, room / w));
      }
    }
    return {
      cols: chosen.cols, once: chosen.once === '1', spacing: chosen.spacing, px: chosen.px, pages: pages.length, fits: pages.length <= limit,
      limit, chordsIn: chosen.chords === 'in', diagrams: chosen.diagrams || 'normal', headings: chosen.headings || 'normal', small, spread
    };
  }

  const api = { fit, pack, stepsFor, breaksIn, GUTTER };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.UkeTwoPager = api;
})(typeof window !== 'undefined' ? window : globalThis);
