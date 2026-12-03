import { useState } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Cartao, IconeTile, Secao, Selo, Tela } from '@/components/fit';
import { cores } from '@/constants/tema';
import { VIDEOS, miniaturaYoutube } from '@/data/videos';

// Página informativa: a matéria escolar de Educação Física e como ela aparece no VOLT Academia.

const LIGACOES = [
  { icone: 'dumbbell', titulo: 'Treinos', rota: '/treinos', texto: 'Planejar o esforço: séries, repetições e descanso são conteúdo de treinamento físico.' },
  { icone: 'weight-lifter', titulo: 'Exercícios', rota: '/exercicios', texto: 'Conhecer cada movimento, os músculos usados e a técnica correta.' },
  { icone: 'chart-line', titulo: 'Evolução', rota: '/evolucao', texto: 'Acompanhar medidas e resultados, como numa avaliação física.' },
  { icone: 'calendar-check', titulo: 'Frequência', rota: '/frequencia', texto: 'Criar o hábito: a regularidade vale mais que um treino isolado.' },
];

const CAPACIDADES = [
  { id: 'forca', nome: 'Força', icone: 'arm-flex',
    texto: 'Capacidade dos músculos de vencer ou sustentar uma resistência, como levantar um peso ou empurrar o próprio corpo.',
    app: 'Grupos Peito, Costas, Pernas, Ombros e Braços.' },
  { id: 'resistencia', nome: 'Resistência', icone: 'heart-pulse',
    texto: 'Capacidade de manter um esforço por bastante tempo. A aeróbica depende do coração e dos pulmões; a muscular, de repetir contrações sem fadigar.',
    app: 'Grupo Cardio (esteira, elíptico, escada) e séries com mais repetições.' },
  { id: 'flexibilidade', nome: 'Flexibilidade', icone: 'yoga',
    texto: 'Amplitude de movimento das articulações. Quem tem boa flexibilidade se move com mais facilidade e menos rigidez.',
    app: 'Grupo Mobilidade (alongamentos e postura da criança).' },
  { id: 'equilibrio', nome: 'Equilíbrio e estabilidade', icone: 'human-handsup',
    texto: 'Capacidade de controlar o corpo parado ou em movimento. O abdômen e a região lombar (o "core") têm papel central na estabilidade do tronco.',
    app: 'Grupo Abdômen (prancha, prancha lateral) e exercícios com uma perna só, como o agachamento búlgaro.' },
];

const PRINCIPIOS = [
  { t: 'Sobrecarga progressiva', d: 'Para evoluir, o corpo precisa de estímulos um pouco maiores que os de costume. Aumente carga, repetições ou séries aos poucos.' },
  { t: 'Especificidade', d: 'O corpo se adapta ao que é treinado. Quer correr melhor? Corra. Quer mais força nas pernas? Treine pernas.' },
  { t: 'Individualidade biológica', d: 'Cada pessoa responde de um jeito, por genética, idade, sono e rotina. Comparar seu ritmo com o de outro atrapalha.' },
  { t: 'Descanso e recuperação', d: 'O músculo se fortalece no descanso, não durante o treino. Por isso cada exercício tem um tempo de descanso entre as séries.' },
];

const BENEFICIOS = [
  { icone: 'heart-pulse', t: 'Coração e circulação', d: 'O coração fica mais eficiente e ajuda a controlar a pressão arterial.' },
  { icone: 'bone', t: 'Ossos e músculos', d: 'O treino de força e de impacto fortalece ossos e músculos e ajuda a prevenir a perda de massa com o passar dos anos.' },
  { icone: 'brain', t: 'Mente', d: 'Ajuda a reduzir estresse e ansiedade, melhora o sono e a concentração.' },
  { icone: 'shield-check-outline', t: 'Prevenção', d: 'Diminui o risco de doenças como diabetes tipo 2 e hipertensão.' },
  { icone: 'account-group-outline', t: 'Convivência', d: 'Esportes e treinos em grupo ajudam na socialização e na disciplina.' },
];

const INTENSIDADES = [
  { t: 'Leve', d: 'Dá para conversar e até cantar. Exemplo: caminhada tranquila.' },
  { t: 'Moderada', d: 'Dá para conversar, mas com um pouco de esforço. Exemplos: caminhada rápida, pedalar.' },
  { t: 'Vigorosa', d: 'Só dá para falar poucas palavras seguidas. Exemplos: corrida, treino intenso.' },
];

const FAIXAS_IMC = [
  ['Abaixo de 18,5', 'Abaixo do peso'],
  ['18,5 a 24,9', 'Faixa normal'],
  ['25 a 29,9', 'Sobrepeso'],
  ['30 ou mais', 'Obesidade'],
];

const MUSCULO = [
  { t: 'Concêntrica', d: 'O músculo encurta ao fazer força. Exemplo: subir o peso na rosca.' },
  { t: 'Excêntrica', d: 'O músculo alonga enquanto controla o peso. Exemplo: descer o peso na rosca.' },
  { t: 'Isométrica', d: 'O músculo faz força sem mudar de tamanho. Exemplo: prancha.' },
  { t: 'Hipertrofia', d: 'Aumento do tamanho do músculo, resultado do treino de força, da alimentação e do descanso.' },
];

const MITOS = [
  { id: 'suor', t: 'Suar muito é queimar mais gordura.', verdade: false,
    d: 'O suor serve para resfriar o corpo. Ele não mede quanta gordura você queimou.' },
  { id: 'abdominal', t: 'Dá para perder gordura só da barriga fazendo abdominal.', verdade: false,
    d: 'O corpo não escolhe de onde tira a gordura. O abdominal fortalece o músculo, mas não elimina a gordura só daquela região.' },
  { id: 'dor', t: 'Dor no dia seguinte significa treino bom.', verdade: false,
    d: 'A dor tardia pode acontecer, mas a ausência dela não quer dizer que o treino foi fraco.' },
  { id: 'adolescente', t: 'Musculação é perigosa para adolescentes.', verdade: false,
    d: 'Com orientação e técnica correta, o fortalecimento muscular é recomendado, inclusive pela OMS.' },
  { id: 'agua', t: 'Beber água durante o treino faz mal.', verdade: false,
    d: 'Manter-se hidratado durante o treino é importante.' },
  { id: 'descanso', t: 'Descansar também faz parte do treino.', verdade: true,
    d: 'É no descanso que o corpo se recupera e evolui.' },
];

const NO_BRASIL = [
  { icone: 'school-outline', t: 'Matéria obrigatória', d: 'A Educação Física é componente curricular obrigatório da educação básica, segundo a LDB (Lei 9.394/1996).' },
  { icone: 'card-account-details-outline', t: 'Profissão regulamentada', d: 'A Lei 9.696/1998 regulamentou a profissão e criou o sistema CONFEF/CREF. Por isso se recomenda procurar um profissional registrado no CREF.' },
  { icone: 'torch', t: 'Jogos Olímpicos', d: 'Os Jogos da Antiguidade datam de 776 a.C., em Olímpia, na Grécia. Os modernos começaram em 1896, em Atenas, por iniciativa de Pierre de Coubertin.' },
];

const RESPEITO = [
  { icone: 'handshake-outline', t: 'Fair play', d: 'Jogar limpo, respeitando regras, adversários e árbitros.' },
  { icone: 'wheelchair-accessibility', t: 'Inclusão', d: 'O esporte adaptado e os Jogos Paralímpicos mostram que o movimento é para todos os corpos.' },
  { icone: 'account-heart-outline', t: 'Sem preconceito', d: 'Na Educação Física todos devem poder participar, sem distinção de corpo, gênero ou habilidade.' },
];

const GLOSSARIO = [
  ['Série', 'Conjunto de repetições seguidas, sem parar.'],
  ['Repetição', 'Uma execução completa do movimento.'],
  ['Carga', 'O peso usado no exercício.'],
  ['Aeróbico', 'Esforço longo, em intensidade que o corpo sustenta usando oxigênio (corrida leve, bicicleta).'],
  ['Anaeróbico', 'Esforço curto e intenso (sprint, levantamento pesado).'],
  ['Sedentarismo', 'Estilo de vida com pouca atividade física.'],
];

const CUIDADOS = [
  'Aqueça de 5 a 10 minutos antes de começar, com movimentos leves.',
  'Aprenda a técnica com carga baixa antes de aumentar o peso.',
  'Beba água antes, durante e depois do treino.',
  'Cansaço muscular é normal; dor aguda ou articular é sinal para parar.',
  'Se tem alguma condição de saúde, converse com um médico antes de começar.',
  'Peça orientação a um profissional de Educação Física (registrado no CREF).',
];

const FONTES = [
  'BNCC (Base Nacional Comum Curricular), componente Educação Física, MEC.',
  'Diretrizes da OMS sobre atividade física e comportamento sedentário, 2020.',
  'Guia de Atividade Física para a População Brasileira, Ministério da Saúde, 2021.',
  'Lei nº 9.394/1996 (LDB) e Lei nº 9.696/1998 (regulamentação da profissão de Educação Física).',
];

function Capacidade({ item, aberta, onPress }) {
  return (
    <Cartao onPress={onPress} style={{ marginBottom: 10 }}>
      <View style={s.linha}>
        <IconeTile nome={item.icone} tamanho={44} />
        <Text style={[s.titulo, { flex: 1 }]}>{item.nome}</Text>
        <MaterialCommunityIcons name={aberta ? 'chevron-up' : 'chevron-down'} size={22} color={cores.texto3} />
      </View>
      {aberta && (
        <View style={{ marginTop: 12 }}>
          <Text style={s.corpo}>{item.texto}</Text>
          <View style={s.noApp}>
            <Text style={s.noAppRotulo}>No app</Text>
            <Text style={[s.corpo, { color: cores.texto, flex: 1 }]}>{item.app}</Text>
          </View>
        </View>
      )}
    </Cartao>
  );
}

function LinhaIcone({ icone, t, d, primeira }) {
  return (
    <View style={[s.linhaIcone, !primeira && s.divisor]}>
      <MaterialCommunityIcons name={icone} size={24} color={cores.lima} style={{ marginTop: 1 }} />
      <View style={{ flex: 1 }}>
        <Text style={s.titulo}>{t}</Text>
        <Text style={[s.corpo, { marginTop: 4 }]}>{d}</Text>
      </View>
    </View>
  );
}

function Mito({ item, aberto, onPress }) {
  return (
    <Cartao onPress={onPress} style={{ marginBottom: 10 }}>
      <View style={s.linha}>
        <Text style={[s.titulo, { flex: 1, fontSize: 15 }]}>{item.t}</Text>
        <MaterialCommunityIcons name={aberto ? 'chevron-up' : 'chevron-down'} size={22} color={cores.texto3} />
      </View>
      {aberto && (
        <View style={{ marginTop: 12 }}>
          <Selo texto={item.verdade ? 'Verdade' : 'Mito'} destaque={item.verdade} />
          <Text style={[s.corpo, { marginTop: 10 }]}>{item.d}</Text>
        </View>
      )}
    </Cartao>
  );
}

function CartaoVideo({ video }) {
  const miniatura = video.miniatura || miniaturaYoutube(video.url);
  return (
    <Pressable
      onPress={() => Linking.openURL(video.url)}
      accessibilityRole="link"
      accessibilityLabel={`Assistir: ${video.titulo}`}
      style={({ pressed }) => [s.video, pressed && { opacity: 0.8 }]}
    >
      <View style={s.miniatura}>
        {!!miniatura && <Image source={{ uri: miniatura }} resizeMode="cover" style={StyleSheet.absoluteFill} />}
        <View style={s.play}>
          <MaterialCommunityIcons name="play" size={30} color={cores.fundo} />
        </View>
      </View>
      <View style={{ padding: 14 }}>
        <Text style={s.titulo}>{video.titulo}</Text>
        {!!(video.canal || video.duracao) && (
          <Text style={s.sub}>{[video.canal, video.duracao].filter(Boolean).join(' · ')}</Text>
        )}
      </View>
    </Pressable>
  );
}

export default function EducacaoFisica() {
  const router = useRouter();
  const [aberta, setAberta] = useState('forca');
  const [mitoAberto, setMitoAberto] = useState(null);

  return (
    <Tela titulo="Educação Física" subtitulo="A matéria escolar por trás do seu treino" exigirCadastro={false}>
      <Cartao>
        <View style={s.linha}>
          <IconeTile nome="school-outline" />
          <View style={{ flex: 1 }}>
            <Text style={s.titulo}>O que a matéria estuda</Text>
            <Text style={s.sub}>Componente curricular da BNCC</Text>
          </View>
        </View>
        <Text style={[s.corpo, { marginTop: 14 }]}>
          A Educação Física escolar estuda a cultura corporal de movimento: jogos, esportes, ginásticas, danças, lutas e práticas corporais de aventura. Na BNCC, ela faz parte da área de Linguagens, porque o corpo também se expressa e se comunica.
        </Text>
        <Text style={[s.corpo, { marginTop: 10 }]}>
          O VOLT Academia trabalha com a parte das ginásticas, em especial a ginástica de condicionamento físico, que usa exercícios planejados para melhorar força, resistência, flexibilidade e saúde.
        </Text>
      </Cartao>

      <Secao titulo="Onde isso aparece no app" />
      {LIGACOES.map((l) => (
        <Cartao key={l.rota} onPress={() => router.push(l.rota)} style={[s.linha, { marginBottom: 10 }]}>
          <MaterialCommunityIcons name={l.icone} size={24} color={cores.lima} />
          <View style={{ flex: 1 }}>
            <Text style={s.titulo}>{l.titulo}</Text>
            <Text style={s.sub}>{l.texto}</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={22} color={cores.texto3} />
        </Cartao>
      ))}

      <Secao titulo="Capacidades físicas" />
      {CAPACIDADES.map((c) => (
        <Capacidade key={c.id} item={c} aberta={aberta === c.id} onPress={() => setAberta(aberta === c.id ? null : c.id)} />
      ))}

      <Secao titulo="Benefícios da atividade física" />
      <Cartao>
        {BENEFICIOS.map((b, i) => (
          <LinhaIcone key={b.t} icone={b.icone} t={b.t} d={b.d} primeira={i === 0} />
        ))}
      </Cartao>

      <Secao titulo="Princípios do treinamento" />
      <Cartao>
        {PRINCIPIOS.map((p, i) => (
          <View key={p.t} style={[s.principio, i > 0 && s.divisor]}>
            <Text style={s.titulo}>{p.t}</Text>
            <Text style={[s.corpo, { marginTop: 4 }]}>{p.d}</Text>
          </View>
        ))}
      </Cartao>

      <Secao titulo="Como o músculo trabalha" />
      <Cartao>
        {MUSCULO.map((m, i) => (
          <View key={m.t} style={[s.principio, i > 0 && s.divisor]}>
            <Text style={s.titulo}>{m.t}</Text>
            <Text style={[s.corpo, { marginTop: 4 }]}>{m.d}</Text>
          </View>
        ))}
      </Cartao>

      <Secao titulo="Intensidade do exercício" />
      <Cartao>
        {INTENSIDADES.map((n, i) => (
          <View key={n.t} style={[s.principio, i > 0 && s.divisor]}>
            <Text style={s.titulo}>{n.t}</Text>
            <Text style={[s.corpo, { marginTop: 4 }]}>{n.d}</Text>
          </View>
        ))}
      </Cartao>
      <Text style={s.nota}>
        Esse é o "teste da fala", um jeito simples de medir o esforço sem aparelho. Uma estimativa da frequência cardíaca máxima é 220 menos a idade; é uma conta aproximada, e cada pessoa pode variar.
      </Text>

      <Secao titulo="Quanto se movimentar (OMS)" />
      <Cartao style={{ marginBottom: 10 }}>
        <Selo texto="Crianças e adolescentes, 5 a 17 anos" destaque />
        <Text style={[s.corpo, { marginTop: 10 }]}>
          Em média, 60 minutos por dia de atividade moderada a vigorosa, incluindo atividades que fortaleçam músculos e ossos em pelo menos 3 dias da semana.
        </Text>
      </Cartao>
      <Cartao>
        <Selo texto="Adultos, 18 a 64 anos" destaque />
        <Text style={[s.corpo, { marginTop: 10 }]}>
          De 150 a 300 minutos por semana de atividade aeróbica moderada (ou de 75 a 150 minutos de atividade vigorosa), mais exercícios de fortalecimento muscular em 2 ou mais dias da semana.
        </Text>
      </Cartao>
      <Text style={[s.nota]}>Qualquer movimento conta: caminhar, pedalar, dançar e brincar também entram na soma.</Text>

      <Secao titulo="IMC (Índice de Massa Corporal)" />
      <Cartao>
        <Text style={s.corpo}>Cálculo: peso (kg) dividido pela altura (m) ao quadrado.</Text>
        <View style={{ marginTop: 12 }}>
          {FAIXAS_IMC.map(([faixa, nome], i) => (
            <View key={faixa} style={[s.faixa, i > 0 && s.divisor]}>
              <Text style={[s.titulo, { fontSize: 14 }]}>{faixa}</Text>
              <Text style={s.corpo}>{nome}</Text>
            </View>
          ))}
        </View>
        <Text style={[s.nota, { marginTop: 12 }]}>
          Faixas para adultos, segundo a OMS. Para adolescentes, a avaliação usa tabelas por idade e deve ser feita por um profissional.
        </Text>
      </Cartao>
      <Text style={s.nota}>
        Limitação: o IMC não separa músculo de gordura. Uma pessoa musculosa pode ter IMC alto sem excesso de gordura. Por isso ele é só uma referência inicial.
      </Text>

      <Secao titulo="Mitos e verdades" />
      {MITOS.map((m) => (
        <Mito key={m.id} item={m} aberto={mitoAberto === m.id} onPress={() => setMitoAberto(mitoAberto === m.id ? null : m.id)} />
      ))}

      <Secao titulo="Cuidados antes de treinar" />
      <Cartao>
        {CUIDADOS.map((c, i) => (
          <View key={c} style={[s.cuidado, i > 0 && { marginTop: 12 }]}>
            <MaterialCommunityIcons name="check-circle-outline" size={20} color={cores.lima} style={{ marginTop: 1 }} />
            <Text style={[s.corpo, { flex: 1, color: cores.texto }]}>{c}</Text>
          </View>
        ))}
      </Cartao>

      <Secao titulo="Educação Física no Brasil" />
      <Cartao>
        {NO_BRASIL.map((b, i) => (
          <LinhaIcone key={b.t} icone={b.icone} t={b.t} d={b.d} primeira={i === 0} />
        ))}
      </Cartao>

      <Secao titulo="Esporte, respeito e inclusão" />
      <Cartao>
        {RESPEITO.map((b, i) => (
          <LinhaIcone key={b.t} icone={b.icone} t={b.t} d={b.d} primeira={i === 0} />
        ))}
      </Cartao>

      <Secao titulo="Glossário rápido" />
      <Cartao>
        {GLOSSARIO.map(([termo, def], i) => (
          <View key={termo} style={[s.principio, i > 0 && s.divisor]}>
            <Text style={s.corpo}>
              <Text style={{ color: cores.texto, fontWeight: '800' }}>{termo}: </Text>
              {def}
            </Text>
          </View>
        ))}
      </Cartao>

      {VIDEOS.length > 0 && (
        <>
          <Secao titulo="Vídeos educativos" />
          {VIDEOS.map((v) => (
            <CartaoVideo key={v.url} video={v} />
          ))}
        </>
      )}

      <Secao titulo="Para saber mais" />
      {FONTES.map((f) => (
        <Text key={f} style={s.fonte}>{f}</Text>
      ))}
    </Tela>
  );
}

const s = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  titulo: { color: cores.texto, fontSize: 16, fontWeight: '800' },
  sub: { color: cores.texto2, fontSize: 13, marginTop: 2, lineHeight: 18 },
  corpo: { color: cores.texto2, fontSize: 14, lineHeight: 21 },
  noApp: { flexDirection: 'row', gap: 10, marginTop: 12, padding: 12, borderRadius: 12, backgroundColor: cores.limaFundo },
  noAppRotulo: { color: cores.lima, fontSize: 13, fontWeight: '800' },
  principio: { paddingVertical: 4 },
  linhaIcone: { flexDirection: 'row', gap: 14, paddingVertical: 4 },
  faixa: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 2 },
  divisor: { marginTop: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: cores.borda },
  nota: { color: cores.texto3, fontSize: 13, lineHeight: 19, marginTop: 10 },
  cuidado: { flexDirection: 'row', gap: 10 },
  video: { backgroundColor: cores.superficie, borderRadius: 16, borderWidth: 1, borderColor: cores.borda, overflow: 'hidden', marginBottom: 12 },
  miniatura: { width: '100%', aspectRatio: 16 / 9, backgroundColor: cores.superficie2, alignItems: 'center', justifyContent: 'center' },
  play: { width: 56, height: 56, borderRadius: 28, backgroundColor: cores.lima, alignItems: 'center', justifyContent: 'center' },
  fonte: { color: cores.texto2, fontSize: 13, lineHeight: 19, marginBottom: 8 },
});
