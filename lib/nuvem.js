// Venda pelo site do GitHub: pedidos, vagas e entrada ficam na Pingou (Supabase). O painel daqui lê e manda para lá.
const db = require('./dados'), pingou = require('./pingou'), cripto = require('node:crypto');
const SITE = 'https://www.somossalus.com.br';
const API = process.env.API_INGRESSOS || 'https://isvsjccvhjbqobswcrhs.supabase.co/functions/v1/apps/ingressos/salus'; // público, sem chave
const ativa = () => !!db.segredos.pingou?.nuvem;
const chamar = (rota, corpo = {}) => pingou.chamar('ingressos-painel/' + rota, corpo).catch(e => { throw Object.assign(e, { status: e.http >= 400 && e.http < 500 ? e.http : 502 }); });
const lista = async (rota = 'lista', corpo) => (await chamar(rota, corpo)).pedidos;
/** Manda o cadastro e os preços do evento para a venda. Só o que o comprador já vê no site. */
async function enviar(id, porta) {
  const ing = require('./ingressos'), ev = ing.evento(id); if (!ev) throw Object.assign(new Error('Evento não encontrado.'), { status: 404 });
  const lotes = ing.lotes(ev).map(({ restam, motivo, taxa, ...l }) => l); // preço já com a taxa embutida
  await chamar('evento', { evento: ev, lotes, cupons: ing.config(id).cupons, vendas: ev.vendas === true, ...(porta && { porta }) });
}
const enviarTodos = async () => { for (const ev of db.conteudo.eventos) await enviar(ev.id); };
async function novaPorta(id) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = [...cripto.randomBytes(12)].map(b => A[b & 31]).join('').match(/.{4}/g).join('-');
  await enviar(id, s); return s;
}
module.exports = { SITE, API, ativa, lista, chamar, enviar, enviarTodos, novaPorta };
