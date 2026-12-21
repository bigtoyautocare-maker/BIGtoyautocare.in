(() => {
  // Minimal, self-contained ISO/IEC 18004 QR Code (Model 2, Byte mode, EC Level M, Versions 1..12)
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  }

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const root = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return Array.from(res.slice(data.length));
  }

  // EC Level M specs for Versions 1..12: [dataCapBytes, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
  const VERSION_SPECS_M = [
    null,
    [14, 10, 1, 16, 0, 0],
    [26, 16, 1, 28, 0, 0],
    [42, 26, 1, 44, 0, 0],
    [62, 18, 2, 32, 0, 0],
    [84, 24, 2, 43, 0, 0],
    [106, 16, 4, 27, 0, 0],
    [122, 18, 4, 31, 0, 0],
    [152, 22, 2, 38, 2, 39],
    [180, 22, 3, 36, 2, 37],
    [213, 26, 4, 43, 1, 44],
    [251, 30, 1, 50, 4, 51],
    [287, 22, 6, 36, 2, 37],
  ];

  const ALIGNMENT_CENTERS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
  ];

  function encodeBytesUtf8(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(String(str)));
    }
    const raw = unescape(encodeURIComponent(String(str)));
    return Array.from(raw, (ch) => ch.charCodeAt(0));
  }

  function pickVersion(byteLen) {
    for (let v = 1; v < VERSION_SPECS_M.length; v++) {
      if (byteLen <= VERSION_SPECS_M[v][0]) return v;
    }
    throw new Error("QR payload exceeds maximum length");
  }

  function buildDataCodewords(bytes, version) {
    const spec = VERSION_SPECS_M[version];
    const totalDataCodewords = spec[2] * spec[3] + spec[4] * spec[5];
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, version >= 10 ? 16 : 8);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    const maxBits = totalDataCodewords * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data.push(b);
    }
    const padBytes = [0xec, 0x11];
    let p = 0;
    while (data.length < totalDataCodewords) {
      data.push(padBytes[p % 2]);
      p++;
    }
    return data;
  }

  function interleaveBlocks(dataCodewords, version) {
    const [, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] = VERSION_SPECS_M[version];
    const blocksData = [];
    const blocksEc = [];
    let offset = 0;

    for (let i = 0; i < g1Blocks; i++) {
      const slice = dataCodewords.slice(offset, offset + g1Data);
      offset += g1Data;
      blocksData.push(slice);
      blocksEc.push(rsRemainder(slice, ecPerBlock));
    }
    for (let i = 0; i < g2Blocks; i++) {
      const slice = dataCodewords.slice(offset, offset + g2Data);
      offset += g2Data;
      blocksData.push(slice);
      blocksEc.push(rsRemainder(slice, ecPerBlock));
    }

    const out = [];
    const maxDataLen = Math.max(g1Data, g2Data || 0);
    for (let c = 0; c < maxDataLen; c++) {
      for (let b = 0; b < blocksData.length; b++) {
        if (c < blocksData[b].length) out.push(blocksData[b][c]);
      }
    }
    for (let c = 0; c < ecPerBlock; c++) {
      for (let b = 0; b < blocksEc.length; b++) {
        out.push(blocksEc[b][c]);
      }
    }
    return out;
  }

  function createMatrix(version) {
    const size = version * 4 + 17;
    const mod = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFn = Array.from({ length: size }, () => new Array(size).fill(false));

    const setFn = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mod[r][c] = dark ? 1 : 0;
        isFn[r][c] = true;
      }
    };

    const drawFinder = (top, left) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = top + dr;
          const c = left + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inSep = dr === -1 || dr === 7 || dc === -1 || dc === 7;
          const dark =
            !inSep &&
            (dr === 0 ||
              dr === 6 ||
              dc === 0 ||
              dc === 6 ||
              (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFn(r, c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    const drawAlign = (cr, cc) => {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFn(cr + dr, cc + dc, dist !== 1);
        }
      }
    };

    const centers = ALIGNMENT_CENTERS[version];
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === centers.length - 1) || (i === centers.length - 1 && j === 0)) {
          continue;
        }
        drawAlign(centers[i], centers[j]);
      }
    }

    for (let i = 8; i < size - 8; i++) {
      if (!isFn[6][i]) setFn(6, i, i % 2 === 0);
      if (!isFn[i][6]) setFn(i, 6, i % 2 === 0);
    }

    // Reserve format areas + dark module
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        if (!isFn[8][i]) setFn(8, i, false);
        if (!isFn[i][8]) setFn(i, 8, false);
      }
    }
    for (let i = 0; i < 8; i++) {
      if (!isFn[8][size - 1 - i]) setFn(8, size - 1 - i, false);
      if (!isFn[size - 1 - i][8]) setFn(size - 1 - i, 8, false);
    }
    setFn(size - 8, 8, true);

    // Reserve version info for V7+
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const verBits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((verBits >>> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = size - 11 + (i % 3);
        setFn(a, b, bit);
        setFn(b, a, bit);
      }
    }

    return { size, mod, isFn };
  }

  function placeData(matrix, codewords) {
    const { size, mod, isFn } = matrix;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let k = 0; k < 2; k++) {
          const c = right - k;
          if (!isFn[r][c]) {
            let dark = false;
            if (bitIdx < totalBits) {
              dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            mod[r][c] = dark ? 1 : 0;
          }
        }
      }
      upward = !upward;
    }
  }

  const MASK_FNS = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  function computeFormatBits(maskIdx) {
    // EC Level M = 00
    const data = maskIdx; // (0 << 3) | maskIdx
    let rem = data << 10;
    for (let i = 4; i >= 0; i--) {
      if (rem & (1 << (i + 10))) rem ^= 0x537 << i;
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function applyFormat(mod, size, maskIdx) {
    const bits = computeFormatBits(maskIdx);
    for (let i = 0; i < 15; i++) {
      const bit = ((bits >>> i) & 1) === 1 ? 1 : 0;
      if (i < 6) mod[i][8] = bit;
      else if (i < 8) mod[i + 1][8] = bit;
      else mod[size - 15 + i][8] = bit;

      if (i < 8) mod[8][size - 1 - i] = bit;
      else if (i < 9) mod[8][15 - i] = bit;
      else mod[8][14 - i] = bit;
    }
  }

  function penaltyScore(mod, size) {
    let score = 0;
    // Rule 1
    for (let r = 0; r < size; r++) {
      let runRow = 1;
      let runCol = 1;
      for (let c = 1; c < size; c++) {
        if (mod[r][c] === mod[r][c - 1]) runRow++;
        else {
          if (runRow >= 5) score += 3 + (runRow - 5);
          runRow = 1;
        }
        if (mod[c][r] === mod[c - 1][r]) runCol++;
        else {
          if (runCol >= 5) score += 3 + (runCol - 5);
          runCol = 1;
        }
      }
      if (runRow >= 5) score += 3 + (runRow - 5);
      if (runCol >= 5) score += 3 + (runCol - 5);
    }
    // Rule 2
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const sum = mod[r][c] + mod[r][c + 1] + mod[r + 1][c] + mod[r + 1][c + 1];
        if (sum === 0 || sum === 4) score += 3;
      }
    }
    // Rule 3
    const matchPat = (arr) => {
      let cnt = 0;
      for (let i = 0; i <= arr.length - 11; i++) {
        const p1 = arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 && arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 0 && arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
        const p2 = arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 && arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 && arr[i + 7] === 1 && arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1;
        if (p1 || p2) cnt++;
      }
      return cnt * 40;
    };
    for (let i = 0; i < size; i++) {
      score += matchPat(mod[i]);
      const col = [];
      for (let r = 0; r < size; r++) col.push(mod[r][i]);
      score += matchPat(col);
    }
    // Rule 4
    let dark = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) dark += mod[r][c];
    const pct = (dark * 100) / (size * size);
    const k = Math.min(Math.abs(Math.floor(pct / 5) * 5 - 50) / 5, Math.abs(Math.ceil(pct / 5) * 5 - 50) / 5);
    score += k * 10;
    return score;
  }

  function encodeMatrix(text) {
    const bytes = encodeBytesUtf8(text);
    const version = pickVersion(bytes.length);
    const data = buildDataCodewords(bytes, version);
    const codewords = interleaveBlocks(data, version);
    const base = createMatrix(version);
    placeData(base, codewords);

    let bestMask = 0;
    let bestScore = Infinity;
    let bestMod = null;

    for (let m = 0; m < 8; m++) {
      const candidate = base.mod.map((row, r) =>
        row.map((val, c) => (!base.isFn[r][c] && MASK_FNS[m](r, c) ? val ^ 1 : val))
      );
      applyFormat(candidate, base.size, m);
      const sc = penaltyScore(candidate, base.size);
      if (sc < bestScore) {
        bestScore = sc;
        bestMask = m;
        bestMod = candidate;
      }
    }
    return { size: base.size, modules: bestMod, version, mask: bestMask };
  }

  function toSvg(text, quietZone = 4) {
    const { size, modules } = encodeMatrix(text);
    const dim = size + quietZone * 2;
    let d = "";
    for (let r = 0; r < size; r++) {
      let runStart = -1;
      for (let c = 0; c <= size; c++) {
        const isDark = c < size && modules[r][c] === 1;
        if (isDark && runStart === -1) {
          runStart = c;
        } else if (!isDark && runStart !== -1) {
          d += `M${runStart + quietZone},${r + quietZone}h${c - runStart}v1h-${c - runStart}z`;
          runStart = -1;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="UPI QR Code"><rect width="${dim}" height="${dim}" fill="#ffffff"/><path d="${d}" fill="#000000"/></svg>`;
  }

  function toDataUri(text) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(toSvg(text));
  }

  const api = { encodeMatrix, toSvg, toDataUri, VERSION_SPECS_M };
  if (typeof window !== "undefined") window.BIGtoyQR = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
