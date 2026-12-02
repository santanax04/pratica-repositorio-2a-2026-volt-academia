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

      <Secao titulo="Princípios do treinamento" />
      <Cartao>
        {PRINCIPIOS.map((p, i) => (
          <View key={p.t} style={[s.principio, i > 0 && s.divisor]}>
            <Text style={s.titulo}>{p.t}</Text>
            <Text style={[s.corpo, { marginTop: 4 }]}>{p.d}</Text>
          </View>
        ))}
      </Cartao>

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

      <Secao titulo="Cuidados antes de treinar" />
      <Cartao>
        {CUIDADOS.map((c, i) => (
          <View key={c} style={[s.cuidado, i > 0 && { marginTop: 12 }]}>
            <MaterialCommunityIcons name="check-circle-outline" size={20} color={cores.lima} style={{ marginTop: 1 }} />
            <Text style={[s.corpo, { flex: 1, color: cores.texto }]}>{c}</Text>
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
  divisor: { marginTop: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: cores.borda },
  nota: { color: cores.texto3, fontSize: 13, lineHeight: 19, marginTop: 10 },
  cuidado: { flexDirection: 'row', gap: 10 },
  video: { backgroundColor: cores.superficie, borderRadius: 16, borderWidth: 1, borderColor: cores.borda, overflow: 'hidden', marginBottom: 12 },
  miniatura: { width: '100%', aspectRatio: 16 / 9, backgroundColor: cores.superficie2, alignItems: 'center', justifyContent: 'center' },
  play: { width: 56, height: 56, borderRadius: 28, backgroundColor: cores.lima, alignItems: 'center', justifyContent: 'center' },
  fonte: { color: cores.texto2, fontSize: 13, lineHeight: 19, marginBottom: 8 },
});
