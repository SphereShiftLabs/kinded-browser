'use strict';
// A small, read-only SQLite file reader (J137 Pass 10). Reads one table's rows from a browser's own history database file
// (Chrome/Edge "History", Firefox "places.sqlite") that the person chose, entirely on this device. No writing, no network,
// no third-party code. Supports table b-trees, overflow pages and the standard record format; refuses anything else.
(function (g) {
  function open(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (u8.length < 512 || String.fromCharCode(...u8.subarray(0, 15)) !== 'SQLite format 3') throw Error('That file isn\u2019t a browser history database.');
    let pageSize = dv.getUint16(16); if (pageSize === 1) pageSize = 65536;
    const usable = pageSize - u8[20], enc = dv.getUint32(56);
    if (enc !== 1 && enc !== 0) throw Error('Unsupported text encoding in that file.');
    const td = new TextDecoder('utf-8', { fatal: false });
    const pageAt = (n) => { const o = (n - 1) * pageSize; if (n < 1 || o + pageSize > u8.length) throw Error('That file looks damaged or incomplete.'); return o; };
    function varint(p) { let v = 0n; for (let i = 0; i < 8; i++) { const b = u8[p + i]; v = (v << 7n) | BigInt(b & 0x7f); if (!(b & 0x80)) return [v, p + i + 1]; } v = (v << 8n) | BigInt(u8[p + 8]); return [v, p + 9]; }
    const vnum = (p) => { const [v, q] = varint(p); return [Number(v), q]; };
    function payload(cellStart, size) {
      const X = usable - 35;
      if (size <= X) return u8.subarray(cellStart, cellStart + size);
      const M = Math.floor(((usable - 12) * 32) / 255) - 23, K = M + ((size - M) % (usable - 4)), local = K <= X ? K : M;
      const out = new Uint8Array(size); out.set(u8.subarray(cellStart, cellStart + local), 0);
      let have = local, next = dv.getUint32(cellStart + local), guard = 0;
      while (have < size && next) {
        if (++guard > 100000) throw Error('That file looks damaged.');
        const o = pageAt(next), take = Math.min(usable - 4, size - have);
        out.set(u8.subarray(o + 4, o + 4 + take), have); have += take; next = dv.getUint32(o);
      }
      return out;
    }
    function record(p8) {
      const dv8 = new DataView(p8.buffer, p8.byteOffset, p8.byteLength);
      let [hlen, q] = (() => { let v = 0, i = 0; for (; i < 9; i++) { const b = p8[i]; v = v * 128 + (b & 0x7f); if (!(b & 0x80)) break; } return [v, i + 1]; })();
      const types = []; while (q < hlen) { let v = 0, i = 0; for (; i < 9; i++) { const b = p8[q + i]; v = v * 128 + (b & 0x7f); if (!(b & 0x80)) break; } types.push(v); q += i + 1; }
      let d = hlen; const vals = [];
      const intN = (n) => { let v = BigInt.asIntN(8, BigInt(p8[d])); for (let i = 1; i < n; i++) v = (v << 8n) | BigInt(p8[d + i]); d += n; return Number(v); };
      for (const t of types) {
        if (t === 0) vals.push(null); else if (t >= 1 && t <= 4) vals.push(intN([0, 1, 2, 3, 4][t])); else if (t === 5) vals.push(intN(6)); else if (t === 6) vals.push(intN(8));
        else if (t === 7) { vals.push(dv8.getFloat64(d)); d += 8; } else if (t === 8) vals.push(0); else if (t === 9) vals.push(1);
        else if (t >= 12 && t % 2 === 0) { const n = (t - 12) / 2; vals.push(p8.subarray(d, d + n)); d += n; }
        else if (t >= 13) { const n = (t - 13) / 2; vals.push(td.decode(p8.subarray(d, d + n))); d += n; }
        else throw Error('Unsupported value in that file.');
      }
      return vals;
    }
    function* rows(root) {
      const stack = [root], seen = new Set();
      while (stack.length) {
        const n = stack.pop(); if (seen.has(n)) throw Error('That file looks damaged.'); seen.add(n);
        const o = pageAt(n), h = n === 1 ? o + 100 : o, type = u8[h], count = dv.getUint16(h + 3);
        if (type === 0x0d) {
          for (let i = 0; i < count; i++) {
            let p = o + dv.getUint16(h + 8 + i * 2); let size, rowid; [size, p] = vnum(p); [rowid, p] = vnum(p);
            yield [rowid, record(payload(p, size))];
          }
        } else if (type === 0x05) {
          const kids = []; for (let i = 0; i < count; i++) kids.push(dv.getUint32(o + dv.getUint16(h + 12 + i * 2)));
          kids.push(dv.getUint32(h + 8)); for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
        } else throw Error('That file has an unsupported layout.');
      }
    }
    function tables() { const out = {}; for (const [, r] of rows(1)) if (r[0] === 'table') out[r[1]] = { root: r[3], sql: r[4] || '' }; return out; }
    function columns(sql) {
      const body = sql.slice(sql.indexOf('(') + 1, sql.lastIndexOf(')')); const cols = []; let depth = 0, cur = '';
      for (const ch of body) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { cols.push(cur); cur = ''; } else cur += ch; }
      cols.push(cur);
      return cols.map((c) => c.trim()).filter((c) => c && !/^(primary|unique|check|foreign|constraint)\b/i.test(c)).map((c) => { const name = c.match(/^["`[]?(\w+)/)[1]; return { name, rowidAlias: /^\S+\s+integer\s+primary\s+key/i.test(c) }; });
    }
    function* table(name) {
      const t = tables()[name]; if (!t) throw Error('missing table ' + name);
      const cols = columns(t.sql);
      for (const [rowid, vals] of rows(t.root)) { const o = {}; cols.forEach((c, i) => { o[c.name] = c.rowidAlias ? rowid : (vals[i] ?? null); }); yield o; }
    }
    return { tables, table };
  }
  g.KindedSQLite = { open };
})(globalThis);
