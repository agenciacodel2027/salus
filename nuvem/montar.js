// Junta tudo num arquivo só para colar no Supabase: node nuvem/montar.js
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
process.env.DADOS = fs.mkdtempSync(path.join(os.tmpdir(), 'salus-')); // só o conteúdo inicial, nunca os dados deste computador
const ler = n => fs.readFileSync(path.join(__dirname, '..', 'lib', n), 'utf8'), { conteudo } = require('../lib/dados');
const partes = `const INICIAL = ${JSON.stringify(conteudo)};
function moduloEsquema() { const module = { exports: {} };
${ler('esquema.js')}
return module.exports; }
function moduloGestao() { const module = { exports: {} };
${ler('gestao.js')}
return module.exports; }
function moduloIngressos(dados) { const module = { exports: {} }, require = (n) => n === "node:crypto" ? criptoNode : n === "./dados" ? dados : { pronta: () => true };
${ler('ingressos.js')}
return module.exports; }`;
fs.mkdirSync(path.join(__dirname, 'pronto'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'pronto', 'index.ts'), fs.readFileSync(path.join(__dirname, 'funcao.ts'), 'utf8').replace('/*PARTES*/', () => partes));
console.log('Pronto em nuvem/pronto/index.ts');
