import { lojas } from './armazenamento';
// Os serviços abaixo registram suas lojas ao serem importados; sem isso, o backup não as encontraria.
import './perfil';
import './favoritos';
import './frequencia';
import './medidas';
import './personais';
import './sessoes';

// O que entra no backup. As fotos de evolução ficam de fora: são grandes demais para virar um código.
const CAMPOS = {
  perfil: { chave: '@volt:perfil', tipo: 'objeto', nome: 'Cadastro' },
  favoritos: { chave: '@volt:favoritos', tipo: 'lista', nome: 'Favoritos' },
  frequencia: { chave: '@volt:frequencia', tipo: 'lista', nome: 'Presenças' },
  medidas: { chave: '@volt:medidas', tipo: 'lista', nome: 'Medidas' },
  personais: { chave: '@volt:personais', tipo: 'lista', nome: 'Personais' },
  sessoes: { chave: '@volt:sessoes', tipo: 'lista', nome: 'Sessões' },
};

const tamanho = (v) => (Array.isArray(v) ? v.length : v ? 1 : 0);

export function gerarBackup() {
  const dados = {};
  for (const [campo, { chave }] of Object.entries(CAMPOS)) {
    dados[campo] = lojas.get(chave)?.obter().valor ?? null;
  }
  return JSON.stringify({ app: 'volt-academia', versao: 1, criadoEm: new Date().toISOString(), dados }, null, 2);
}

// Lê e confere o texto colado. Devolve { ok, dados, resumo } ou { ok:false, erro }.
export function interpretarBackup(texto) {
  let obj;
  try {
    obj = JSON.parse(String(texto).trim());
  } catch {
    return { ok: false, erro: 'Esse texto não parece um código de backup do VOLT. Cole o código inteiro.' };
  }
  if (!obj || obj.app !== 'volt-academia' || typeof obj.dados !== 'object' || obj.dados === null) {
    return { ok: false, erro: 'Esse código não é de um backup do VOLT Academia.' };
  }
  const dados = {};
  const resumo = [];
  for (const [campo, { tipo, nome }] of Object.entries(CAMPOS)) {
    const v = obj.dados[campo];
    if (v === undefined || v === null) continue;
    const certo = tipo === 'lista' ? Array.isArray(v) : typeof v === 'object' && !Array.isArray(v);
    if (!certo) return { ok: false, erro: `O campo "${nome}" do backup está corrompido.` };
    dados[campo] = v;
    resumo.push(`${nome}: ${tamanho(v)}`);
  }
  if (!resumo.length) return { ok: false, erro: 'O backup está vazio.' };
  return { ok: true, dados, resumo, criadoEm: obj.criadoEm };
}

export async function restaurarBackup(dados) {
  for (const [campo, valor] of Object.entries(dados)) {
    const loja = lojas.get(CAMPOS[campo].chave);
    if (loja) await loja.definir(valor);
  }
}
