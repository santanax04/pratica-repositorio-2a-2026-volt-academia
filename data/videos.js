// Vídeos educativos da página "Educação Física" (Perfil > Educação Física).
// Para adicionar um vídeo, copie um bloco abaixo e cole o link do YouTube em `url`.
// Se a lista ficar vazia, a seção de vídeos some da página.
//
// Exemplo (apague as barras // para usar):
// { url: 'https://www.youtube.com/watch?v=XXXXXXXXXXX', titulo: 'O que são capacidades físicas?', canal: 'Nome do canal', duracao: '6 min' },
// ATENÇÃO: os títulos abaixo são provisórios. Troque 'Vídeo educativo N' pelo título real de cada vídeo
// e, se quiser, acrescente canal e duracao.
export const VIDEOS = [
  { url: 'https://youtu.be/6rwF4tdgbAQ', titulo: 'O Exercício Físico Cuida Da Minha Saúde' },
  { url: 'https://youtu.be/alZZ2PQ0SL8', titulo: 'Praticas de Exercício e Saúde' },
  { url: 'https://youtu.be/nwXSqEdYl1c', titulo: 'A Importância do Exercício Físico' },
  { url: 'https://youtu.be/IBHyEn6qMe4', titulo: 'Efeitos da Atividade Física na saúde e no cérebro' },
  { url: 'https://youtu.be/R6rbZ96Wdh8', titulo: 'Atividade Física X Exercício Físico' },
  { url: 'https://youtu.be/mTLW2c2Fjp0', titulo: 'Os Benefícios do Exercício e da Atividade Física' },
];

// Aceita links do tipo youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID e youtube.com/embed/ID.
export const idDoYoutube = (url) => {
  const m = String(url).match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
};

export const miniaturaYoutube = (url) => {
  const id = idDoYoutube(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
};
