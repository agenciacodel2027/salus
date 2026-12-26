// Integração com a API oficial do Instagram (login do Instagram). O token fica só no servidor.
const fs = require('node:fs'), path = require('node:path');
const db = require('./dados');
const API = 'https://graph.instagram.com', DIA = 864e5, QUANTOS = 6;

async function pedir(caminho, params) {
  const r = await fetch(`${API}${caminho}?${new URLSearchParams(params)}`, { signal: AbortSignal.timeout(15000) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) {
    const cod = j.error?.code;
    throw Object.assign(new Error(cod === 190 ? 'O Instagram recusou o código de acesso. Gere um novo e conecte outra vez.'
      : `O Instagram respondeu com erro${cod ? ' ' + cod : ''}. Tente de novo em alguns minutos.`), { status: 502 });
  }
  return j;
}

async function baixar(url, id) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || !/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(u.hostname)) return '';
  const r = await fetch(u, { signal: AbortSignal.timeout(20000) });
  if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) return '';
  const nome = id.replace(/\D/g, '') + '.jpg';
  fs.writeFileSync(path.join(db.PASTA, 'instagram', nome), Buffer.from(await r.arrayBuffer()));
  return '/instagram/' + nome;
}

async function sincronizar(token = db.segredos.instagram?.token) {
  if (!token) throw Object.assign(new Error('Conecte o Instagram primeiro.'), { status: 400 });
  const eu = await pedir('/me', { fields: 'user_id,username', access_token: token });
  const { data = [] } = await pedir('/me/media', { fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp', limit: QUANTOS, access_token: token });
  const posts = [];
  for (const p of data.slice(0, QUANTOS)) {
    const origem = p.media_type === 'VIDEO' ? p.thumbnail_url : p.media_url;
    const foto = origem ? await baixar(origem, String(p.id)).catch(() => '') : '';
    if (foto && /^https:\/\/(www\.)?instagram\.com\//.test(p.permalink)) posts.push({ foto, link: p.permalink, legenda: String(p.caption || '').slice(0, 140), video: p.media_type === 'VIDEO' });
  }
  return { usuario: eu.username, posts, atualizado: new Date().toISOString(), erro: '' };
}

async function conectar(token) {
  token = String(token || '').trim();
  if (!/^[\w-]{30,600}$/.test(token)) throw Object.assign(new Error('Esse código não parece válido. Copie o código inteiro, sem espaços.'), { status: 400 });
  const novo = await sincronizar(token);
  db.segredos.instagram = { token, renovado: Date.now() }; db.salvar('segredos');
  db.instagram = novo; db.salvar('instagram');
}
async function atualizar() { db.instagram = await sincronizar(); db.salvar('instagram'); }
function desconectar() {
  delete db.segredos.instagram; db.salvar('segredos');
  db.instagram = { usuario: '', posts: [], atualizado: null, erro: '' }; db.salvar('instagram');
  for (const f of fs.readdirSync(path.join(db.PASTA, 'instagram'))) fs.unlinkSync(path.join(db.PASTA, 'instagram', f));
}

// Busca posts novos a cada 6 horas e renova o acesso toda semana (ele vence em 60 dias).
async function rotina() {
  const s = db.segredos.instagram;
  if (!s) return;
  try {
    if (Date.now() - s.renovado > 7 * DIA) {
      const j = await pedir('/refresh_access_token', { grant_type: 'ig_refresh_token', access_token: s.token });
      if (db.segredos.instagram !== s) return;
      db.segredos.instagram = { token: j.access_token, renovado: Date.now() }; db.salvar('segredos');
    }
    const usado = db.segredos.instagram, novo = await sincronizar();
    if (db.segredos.instagram === usado) { db.instagram = novo; db.salvar('instagram'); }
  } catch (e) {
    if (db.segredos.instagram) { db.instagram.erro = e.status ? e.message : 'Sem conexão com o Instagram na última tentativa.'; db.salvar('instagram'); }
  }
}
function iniciar() { setTimeout(rotina, 5000).unref(); setInterval(rotina, 6 * 36e5).unref(); }
module.exports = { conectar, atualizar, desconectar, iniciar };
