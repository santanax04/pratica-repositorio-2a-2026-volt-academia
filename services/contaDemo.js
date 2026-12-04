import { useSyncExternalStore } from 'react';

// DEMONSTRAÇÃO: simula uma conta na nuvem. Nada é enviado a servidor algum e
// nada é gravado: o "login" vale só enquanto o app está aberto.
let estado = { email: null };
const ouvintes = new Set();
const mudar = (novo) => {
  estado = novo;
  ouvintes.forEach((fn) => fn());
};
const assinar = (fn) => {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
};
const obter = () => estado;

export const useContaDemo = () => useSyncExternalStore(assinar, obter, obter);
export const entrarDemo = (email) => mudar({ email });
export const sairDemo = () => mudar({ email: null });
