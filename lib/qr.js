// QR Code sem dependências: modo byte, correção M, versões 1 a 10 (até 213 letras).
const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCOS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const brutos = v => { let n = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v > 6) n -= 36; } return Math.floor(n / 8); };
const mult = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
function divisor(grau) { const r = Array(grau).fill(0); r[grau - 1] = 1; let raiz = 1; for (let i = 0; i < grau; i++) { for (let j = 0; j < grau; j++) { r[j] = mult(r[j], raiz); if (j + 1 < grau) r[j] ^= r[j + 1]; } raiz = mult(raiz, 2); } return r; }
function resto(dados, div) { const r = Array(div.length).fill(0); for (const b of dados) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mult(c, f); }); } return r; }

function matriz(texto) {
  const bytes = [...new TextEncoder().encode(texto)];
  let v = 1; const cabe = x => brutos(x) - ECC[x] * BLOCOS[x];
  while (v <= 10 && bytes.length + (v < 10 ? 2 : 3) > cabe(v)) v++;
  if (v > 10) throw new Error('Texto grande demais para o QR.');
  const bits = [], por = (n, q) => { for (let i = q - 1; i >= 0; i--) bits.push((n >>> i) & 1); };
  por(4, 4); por(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => por(b, 8));
  const total = cabe(v) * 8; por(0, Math.min(4, total - bits.length)); por(0, (8 - bits.length % 8) % 8);
  for (let p = 0xec; bits.length < total; p ^= 0xec ^ 0x11) por(p, 8);
  const dados = []; for (let i = 0; i < bits.length; i += 8) dados.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // blocos com correção de erro, intercalados
  const nb = BLOCOS[v], curtos = nb - brutos(v) % nb, tam = Math.floor(brutos(v) / nb), div = divisor(ECC[v]), blocos = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = dados.slice(k, k + tam - ECC[v] + (i < curtos ? 0 : 1)); k += d.length; const e = resto(d, div); if (i < curtos) d.push(null); blocos.push(d.concat(e)); }
  const fim = []; for (let i = 0; i < blocos[0].length; i++) for (const b of blocos) if (b[i] !== null) fim.push(b[i]);

  const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(false)), fixo = Array.from({ length: n }, () => Array(n).fill(false));
  const f = (x, y, c) => { m[y][x] = !!c; fixo[y][x] = true; };
  for (let i = 0; i < n; i++) { f(6, i, i % 2 === 0); f(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < n && y >= 0 && y < n) f(x, y, d !== 2 && d !== 4); }
  if (v > 1) {
    const q = Math.floor(v / 7) + 2, passo = Math.floor((v * 8 + q * 3 + 5) / (q * 4 - 4)) * 2, pos = [6];
    for (let p = n - 7; pos.length < q; p -= passo) pos.splice(1, 0, p);
    pos.forEach((x, i) => pos.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === q - 1) || (i === q - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) f(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  }
  const formato = masc => {
    const d = masc; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); // nível M = 00
    const b = ((d << 10) | r) ^ 0x5412, bit = i => (b >>> i) & 1;
    for (let i = 0; i <= 5; i++) f(8, i, bit(i)); f(8, 7, bit(6)); f(8, 8, bit(7)); f(7, 8, bit(8)); for (let i = 9; i < 15; i++) f(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) f(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) f(8, n - 15 + i, bit(i)); f(8, n - 8, true);
  };
  formato(0);
  if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, c = Math.floor(i / 3); f(a, c, (b >>> i) & 1); f(c, a, (b >>> i) & 1); } }
  let i = 0;
  for (let dir = n - 1; dir >= 1; dir -= 2) { if (dir === 6) dir = 5; for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) { const x = dir - j, y = ((dir + 1) & 2) === 0 ? n - 1 - vert : vert; if (!fixo[y][x] && i < fim.length * 8) { m[y][x] = !!((fim[i >>> 3] >>> (7 - (i & 7))) & 1); i++; } } }

  const MASC = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const mascarar = k => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fixo[y][x] && MASC[k](x, y) === 0) m[y][x] = !m[y][x]; };
  const nota = () => {
    let p = 0, escuros = 0; const linhas = [...m, ...m.map((_, x) => m.map(l => l[x]))];
    for (const l of linhas) { let c = 1; for (let x = 1; x <= n; x++) { if (x < n && l[x] === l[x - 1]) c++; else { if (c >= 5) p += c - 2; c = 1; } } const s = l.map(Number).join(''); for (const alvo of ['10111010000', '00001011101']) for (let a = s.indexOf(alvo); a >= 0; a = s.indexOf(alvo, a + 1)) p += 40; }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (m[y][x]) escuros++; if (y && x && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(escuros * 20 - n * n * 10) / (n * n)) * 10;
  };
  let melhor = 0, menor = Infinity;
  for (let k = 0; k < 8; k++) { formato(k); mascarar(k); const p = nota(); if (p < menor) { menor = p; melhor = k; } mascarar(k); }
  formato(melhor); mascarar(melhor); return m;
}
function svg(texto) {
  const m = matriz(texto), n = m.length + 8; let d = '';
  m.forEach((l, y) => l.forEach((c, x) => { if (c) d += `M${x + 4} ${y + 4}h1v1h-1z`; }));
  return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="Código QR do ingresso" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#000" d="${d}"/></svg>`;
}
module.exports = { matriz, svg };
