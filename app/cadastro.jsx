import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Barra, Botao, Campo, Chip, IconeTile, Selo, Tela } from '@/components/fit';
import { FundoTreino } from '@/components/fit/FundoTreino';
import { MARCA } from '@/constants/marca';
import { cores, raio } from '@/constants/tema';
import { NIVEIS, OBJETIVOS } from '@/data/academia';
import { entrarDemo, useContaDemo } from '@/services/contaDemo';
import { hojeISO } from '@/services/frequencia';
import { adicionarMedida } from '@/services/medidas';
import { salvarPerfil, usePerfil } from '@/services/perfil';

const numero = (v) => Number(String(v).replace(',', '.'));
// Aceita 170 (cm) ou 1,70 (m) e guarda sempre em cm.
const alturaEmCm = (v) => { const n = numero(v); return Math.round(n > 0 && n < 3 ? n * 100 : n); };
const TITULOS = { conta: 'Sua conta', sobre: 'Sobre você', corpo: 'Seu corpo', objetivos: 'Seus objetivos' };
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Cadastro() {
  const router = useRouter();
  const { valor: perfil, carregado } = usePerfil();
  const edicao = !!perfil;
  const conta = useContaDemo();
  // Quem está se cadastrando começa pela conta; quem só edita o cadastro pula essa etapa.
  // A decisão é fixada quando o perfil termina de carregar, para a lista não mudar ao salvar.
  const iniciouNovo = useRef(null);
  if (carregado && iniciouNovo.current === null) iniciouNovo.current = !perfil;
  const cadastroNovo = iniciouNovo.current ?? !perfil;
  const etapas = cadastroNovo ? ['conta', 'sobre', 'corpo', 'objetivos'] : ['sobre', 'corpo', 'objetivos'];

  const [passo, setPasso] = useState(0);
  const etapa = etapas[passo];
  const ultimo = passo === etapas.length - 1;
  const [modoConta, setModoConta] = useState('criar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [senha2, setSenha2] = useState('');
  const [nome, setNome] = useState('');
  const [idade, setIdade] = useState('');
  const [sexo, setSexo] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [nivel, setNivel] = useState('Iniciante');
  const [dias, setDias] = useState(3);
  const [erros, setErros] = useState({});

  // Ao editar, preenche os campos com os dados já salvos (uma única vez).
  const [preenchido, setPreenchido] = useState(false);
  useEffect(() => {
    if (carregado && perfil && !preenchido) {
      setNome(perfil.nome);
      setIdade(String(perfil.idade));
      setSexo(perfil.sexo || '');
      setPeso(String(perfil.peso).replace('.', ','));
      setAltura(String(perfil.altura));
      setObjetivo(perfil.objetivo);
      setNivel(perfil.nivel);
      setDias(perfil.diasSemana);
      setPreenchido(true);
    }
  }, [carregado, perfil, preenchido]);

  function validar(p) {
    const novo = {};
    if (p === 'conta' && !conta.email) {
      if (!EMAIL_OK.test(email.trim())) novo.email = 'Informe um e-mail válido (ex.: nome@email.com).';
      if (senha.length < 6) novo.senha = 'A senha precisa ter pelo menos 6 caracteres.';
      if (modoConta === 'criar' && senha2 !== senha) novo.senha2 = 'As senhas não são iguais.';
    }
    if (p === 'sobre') {
      if (nome.trim().length < 2) novo.nome = 'Digite seu nome.';
      const i = numero(idade);
      if (!Number.isInteger(i) || i < 12 || i > 100) novo.idade = 'Informe uma idade entre 12 e 100.';
      if (!sexo) novo.sexo = 'Escolha uma opção.';
    }
    if (p === 'corpo') {
      const pe = numero(peso);
      if (!(pe > 0)) novo.peso = 'Informe seu peso em kg (ex.: 68,5).';
      const a = numero(altura);
      if (!(a > 0)) novo.altura = 'Informe sua altura (ex.: 170 ou 1,70).';
    }
    if (p === 'objetivos' && !objetivo) novo.objetivo = 'Escolha seu objetivo.';
    setErros(novo);
    return Object.keys(novo).length === 0;
  }

  async function avancar() {
    if (!validar(etapa)) return;
    if (etapa === 'conta' && !conta.email) entrarDemo(email.trim().toLowerCase());
    if (!ultimo) {
      setErros({});
      setPasso(passo + 1);
      return;
    }
    const pesoNovo = numero(peso);
    if (!edicao || Math.abs(pesoNovo - perfil.peso) > 0.001) {
      await adicionarMedida({ id: hojeISO(), data: hojeISO(), peso: pesoNovo, gordura: null, cintura: null });
    }
    await salvarPerfil({
      ...(edicao ? {} : { criadoEm: hojeISO() }),
      nome: nome.trim(),
      idade: Math.round(numero(idade)),
      sexo,
      peso: numero(peso),
      altura: alturaEmCm(altura),
      objetivo,
      nivel,
      diasSemana: dias,
    });
    router.replace(edicao ? '/perfil' : '/');
  }

  function voltar() {
    if (passo > 0) {
      setErros({});
      setPasso(passo - 1);
    } else if (edicao) {
      router.back();
    }
  }

  return (
    <Tela exigirCadastro={false}>
      <FundoTreino altura={132} raio={24}>
        <View style={s.marca}>
          <View style={s.raio}>
            <MaterialCommunityIcons name="lightning-bolt" size={22} color={cores.fundo} />
          </View>
          <Text style={s.marcaTxt}>{MARCA.nome} {MARCA.sub.toUpperCase()}</Text>
        </View>
      </FundoTreino>
      <View style={{ height: 22 }} />

      <Text style={s.titulo}>
        {edicao ? 'Editar cadastro' : etapa === 'conta' ? 'Vamos começar!' : TITULOS[etapa]}
      </Text>
      <Text style={s.sub}>
        {etapa === 'conta' && 'Crie sua conta para não perder seus dados se trocar de aparelho. Se preferir, continue sem conta.'}
        {etapa === 'sobre' && 'Conte um pouco sobre você para montarmos seu plano de treino.'}
        {etapa === 'corpo' && 'Esses dados ajudam a acompanhar sua evolução.'}
        {etapa === 'objetivos' && 'Com isso, indicamos os treinos ideais para você.'}
      </Text>

      <View style={s.progresso}>
        <Barra valor={passo + 1} total={etapas.length} altura={6} />
        <Text style={s.passoTxt}>Passo {passo + 1} de {etapas.length} · {TITULOS[etapa]}</Text>
      </View>

      {etapa === 'conta' && (
        <View>
          <View style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
            <Selo texto="Demonstração: nada é enviado" />
          </View>
          {conta.email ? (
            <View style={s.conectada}>
              <MaterialCommunityIcons name="cloud-check-outline" size={24} color={cores.lima} />
              <View style={{ flex: 1 }}>
                <Text style={s.objNome}>Conta conectada</Text>
                <Text style={s.objResumo}>{conta.email}</Text>
              </View>
            </View>
          ) : (
            <>
              <View style={[s.linhaChips, { marginBottom: 16 }]}>
                <Chip texto="Criar conta" ativo={modoConta === 'criar'} onPress={() => { setModoConta('criar'); setErros({}); }} />
                <Chip texto="Já tenho conta" ativo={modoConta === 'entrar'} onPress={() => { setModoConta('entrar'); setErros({}); }} />
              </View>
              <Campo rotulo="E-mail" valor={email} onChange={setEmail} placeholder="nome@email.com" teclado="email-address" erro={erros.email} autoCapitalize="none" autoCorrect={false} />
              <Campo rotulo="Senha" valor={senha} onChange={setSenha} placeholder="Mínimo de 6 caracteres" erro={erros.senha} secureTextEntry autoCapitalize="none" />
              {modoConta === 'criar' && (
                <Campo rotulo="Repetir a senha" valor={senha2} onChange={setSenha2} placeholder="Digite a senha de novo" erro={erros.senha2} secureTextEntry autoCapitalize="none" />
              )}
              <Pressable onPress={() => { setErros({}); setPasso(passo + 1); }} accessibilityRole="button" style={s.semConta}>
                <Text style={s.semContaTxt}>Continuar sem conta</Text>
              </Pressable>
            </>
          )}
        </View>
      )}

      {etapa === 'sobre' && (
        <View>
          <Campo rotulo="Nome" valor={nome} onChange={setNome} placeholder="Como podemos te chamar?" erro={erros.nome} maxLength={40} />
          <Campo rotulo="Idade" valor={idade} onChange={setIdade} placeholder="Ex.: 17" teclado="numeric" sufixo="anos" erro={erros.idade} maxLength={3} />
          <Text style={s.rotulo}>Sexo</Text>
          <View style={s.linhaChips}>
            {['Feminino', 'Masculino', 'Outro'].map((op) => (
              <Chip key={op} texto={op} ativo={sexo === op} onPress={() => setSexo(op)} />
            ))}
          </View>
          {!!erros.sexo && <Text style={s.erro}>{erros.sexo}</Text>}
        </View>
      )}

      {etapa === 'corpo' && (
        <View>
          <Campo rotulo="Peso" valor={peso} onChange={setPeso} placeholder="Ex.: 68,5" teclado="decimal-pad" sufixo="kg" erro={erros.peso} maxLength={7} />
          <Campo rotulo="Altura" valor={altura} onChange={setAltura} placeholder="Ex.: 170 ou 1,70" teclado="decimal-pad" sufixo="cm" erro={erros.altura} maxLength={5} />
        </View>
      )}

      {etapa === 'objetivos' && (
        <View>
          <Text style={s.rotulo}>Qual é o seu objetivo?</Text>
          {OBJETIVOS.map((o) => {
            const ativo = objetivo === o.id;
            return (
              <Pressable key={o.id} onPress={() => setObjetivo(o.id)} style={[s.objetivo, ativo && s.objetivoAtivo]}>
                <IconeTile nome={o.icone} tamanho={46} cor={ativo ? cores.fundo : cores.lima} fundo={ativo ? cores.lima : cores.limaFundo} />
                <View style={{ flex: 1 }}>
                  <Text style={s.objNome}>{o.nome}</Text>
                  <Text style={s.objResumo}>{o.resumo}</Text>
                </View>
                {ativo && <MaterialCommunityIcons name="check-circle" size={22} color={cores.lima} />}
              </Pressable>
            );
          })}
          {!!erros.objetivo && <Text style={s.erro}>{erros.objetivo}</Text>}

          <Text style={[s.rotulo, { marginTop: 18 }]}>Seu nível</Text>
          <View style={s.linhaChips}>
            {NIVEIS.map((n) => (
              <Chip key={n} texto={n} ativo={nivel === n} onPress={() => setNivel(n)} />
            ))}
          </View>

          <Text style={[s.rotulo, { marginTop: 18 }]}>Quantos dias por semana quer treinar?</Text>
          <View style={s.linhaChips}>
            {[2, 3, 4, 5, 6].map((d) => (
              <Chip key={d} texto={`${d}x`} ativo={dias === d} onPress={() => setDias(d)} />
            ))}
          </View>
        </View>
      )}

      <View style={s.acoes}>
        {(passo > 0 || edicao) && (
          <Botao texto="Voltar" variante="secundario" onPress={voltar} style={{ flex: 1 }} />
        )}
        <Botao
          texto={!ultimo ? 'Continuar' : edicao ? 'Salvar alterações' : 'Começar a treinar'}
          icone={!ultimo ? 'arrow-forward' : 'checkmark'}
          onPress={avancar}
          style={{ flex: 2 }}
        />
      </View>
    </Tela>
  );
}

const s = StyleSheet.create({
  marca: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  raio: { width: 36, height: 36, borderRadius: 12, backgroundColor: cores.lima, alignItems: 'center', justifyContent: 'center' },
  marcaTxt: { color: cores.texto, fontSize: 16, fontWeight: '900', letterSpacing: 3 },
  titulo: { color: cores.texto, fontSize: 30, fontWeight: '900', letterSpacing: -0.7 },
  sub: { color: cores.texto2, fontSize: 14, lineHeight: 20, marginTop: 8 },
  progresso: { marginTop: 22, marginBottom: 26, gap: 10 },
  passoTxt: { color: cores.texto3, fontSize: 12, fontWeight: '700' },
  rotulo: { color: cores.texto2, fontSize: 12, fontWeight: '800', marginBottom: 10, letterSpacing: 0.6, textTransform: 'uppercase' },
  linhaChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  erro: { color: cores.erro, fontSize: 12, marginTop: 8, fontWeight: '600' },
  objetivo: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, marginBottom: 10,
    backgroundColor: cores.superficie, borderRadius: raio.g, borderWidth: 1, borderColor: cores.borda,
  },
  objetivoAtivo: { borderColor: cores.lima, backgroundColor: 'rgba(198,255,61,0.06)' },
  objNome: { color: cores.texto, fontSize: 15, fontWeight: '800' },
  objResumo: { color: cores.texto2, fontSize: 12, marginTop: 2 },
  conectada: {
    flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14,
    backgroundColor: 'rgba(198,255,61,0.06)', borderRadius: raio.g, borderWidth: 1, borderColor: cores.lima,
  },
  semConta: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 12 },
  semContaTxt: { color: cores.texto2, fontSize: 14, fontWeight: '700', textDecorationLine: 'underline' },
  acoes: { flexDirection: 'row', gap: 12, marginTop: 28 },
});
