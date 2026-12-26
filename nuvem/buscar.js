// Traz do painel online o conteúdo e as fotos, para o exportar.js montar o site.
const fs = require('node:fs'), path = require('node:path');
const API = process.env.API_PAINEL || 'https://isvsjccvhjbqobswcrhs.supabase.co/functions/v1/painel-salus', PASTA = process.env.DADOS;
(async () => {
  if (!PASTA) throw new Error('Diga a pasta em DADOS.');
  const r = await fetch(API + '/publico'); if (!r.ok) throw new Error('O painel respondeu ' + r.status);
  const { conteudo } = await r.json(); if (!conteudo?.empresa?.nome || !Array.isArray(conteudo.capas)) throw new Error('Conteúdo incompleto: nada foi publicado.');
  fs.mkdirSync(path.join(PASTA, 'fotos'), { recursive: true }); fs.writeFileSync(path.join(PASTA, 'conteudo.json'), JSON.stringify(conteudo));
  for (const [, n] of new Set([...JSON.stringify(conteudo).matchAll(/"\/fotos\/([\w-]+\.(?:webp|png|jpg))"/g)])) {
    const f = await fetch(`${API}/foto/${n}`); if (!f.ok) throw new Error('Foto não encontrada: ' + n); fs.writeFileSync(path.join(PASTA, 'fotos', n), Buffer.from(await f.arrayBuffer()));
  }
  console.log('Conteúdo recebido.');
})().catch(e => { console.error(e.message); process.exit(1); });
