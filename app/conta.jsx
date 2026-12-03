import { useState } from 'react';
import { Platform, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Botao, Campo, Cartao, Chip, IconeTile, Secao, Selo, Tela } from '@/components/fit';
import { cores } from '@/constants/tema';
import { entrarDemo, sairDemo, useContaDemo } from '@/services/contaDemo';
import { gerarBackup, interpretarBackup, restaurarBackup } from '@/services/backup';

// Página de DEMONSTRAÇÃO: mostra lado a lado as duas formas de não perder a conta.
// A "conta na nuvem" é simulada (nenhum dado sai do aparelho). O backup funciona de verdade, só no aparelho.

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const NUVEM = [
  [true, 'Sobrevive a desinstalar o app e abre em qualquer aparelho.'],
  [true, 'Nada para lembrar de guardar: a conta já está salva.'],
  [false, 'Precisa de um servidor (por exemplo, o Supabase) e de internet para entrar.'],
  [false, 'Guarda dados pessoais fora do aparelho: exige senha segura e cuidado com a LGPD.'],
];
const BACKUP = [
  [true, 'Não precisa de servidor, não tem custo e funciona offline.'],
  [true, 'Os dados ficam só com você.'],
  [false, 'Você precisa gerar e guardar o código antes de desinstalar.'],
  [false, 'Se perder o código, perde os dados.'],
];

function Lista({ itens }) {
  return itens.map(([bom, texto], i) => (
    <View key={texto} style={[s.item, i > 0 && { marginTop: 10 }]}>
      <MaterialCommunityIcons
        name={bom ? 'check-circle-outline' : 'close-circle-outline'}
        size={20}
        color={bom ? cores.lima : cores.texto3}
        style={{ marginTop: 1 }}
      />
      <Text style={[s.corpo, { flex: 1, color: cores.texto }]}>{texto}</Text>
    </View>
  ));
}

function Aviso({ texto }) {
  return (
    <View style={s.aviso}>
      <MaterialCommunityIcons name="information-outline" size={20} color={cores.lima} style={{ marginTop: 1 }} />
      <Text style={[s.corpo, { flex: 1, color: cores.texto }]}>{texto}</Text>
    </View>
  );
}

function Nuvem() {
  const conta = useContaDemo();
  const [modo, setModo] = useState('entrar');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [senha2, setSenha2] = useState('');
  const [erros, setErros] = useState({});
  const [carregando, setCarregando] = useState(false);
  const criar = modo === 'criar';

  const enviar = () => {
    const novo = {};
    if (!EMAIL_OK.test(email.trim())) novo.email = 'Informe um e-mail válido (ex.: nome@email.com).';
    if (senha.length < 6) novo.senha = 'A senha precisa ter pelo menos 6 caracteres.';
    if (criar && senha2 !== senha) novo.senha2 = 'As senhas não são iguais.';
    setErros(novo);
    if (Object.keys(novo).length) return;
    setCarregando(true);
    setTimeout(() => {
      entrarDemo(email.trim().toLowerCase());
      setCarregando(false);
      setSenha('');
      setSenha2('');
    }, 800);
  };

  return (
    <>
      <Aviso texto="Demonstração: o login abaixo é simulado. Nenhum dado é enviado nem guardado, e a sessão some quando você fecha o app." />

      {conta.email ? (
        <Cartao style={{ marginTop: 14 }}>
          <View style={s.linha}>
            <IconeTile nome="cloud-check-outline" />
            <View style={{ flex: 1 }}>
              <Text style={s.titulo}>Conta conectada</Text>
              <Text style={s.sub}>{conta.email}</Text>
            </View>
          </View>
          <Text style={[s.corpo, { marginTop: 14 }]}>
            Numa conta de verdade, seu cadastro, treinos favoritos, presenças e medidas seriam salvos na nuvem a cada mudança e baixados
            quando você entrasse em outro aparelho.
          </Text>
          <Botao texto="Sair da conta" variante="secundario" onPress={sairDemo} style={{ marginTop: 14 }} />
        </Cartao>
      ) : (
        <Cartao style={{ marginTop: 14 }}>
          <View style={s.chips}>
            <Chip texto="Entrar" ativo={!criar} onPress={() => { setModo('entrar'); setErros({}); }} />
            <Chip texto="Criar conta" ativo={criar} onPress={() => { setModo('criar'); setErros({}); }} />
          </View>
          <Campo
            rotulo="E-mail"
            valor={email}
            onChange={setEmail}
            placeholder="nome@email.com"
            teclado="email-address"
            erro={erros.email}
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Campo
            rotulo="Senha"
            valor={senha}
            onChange={setSenha}
            placeholder="Mínimo de 6 caracteres"
            erro={erros.senha}
            secureTextEntry
            autoCapitalize="none"
          />
          {criar && (
            <Campo
              rotulo="Repetir a senha"
              valor={senha2}
              onChange={setSenha2}
              placeholder="Digite a senha de novo"
              erro={erros.senha2}
              secureTextEntry
              autoCapitalize="none"
            />
          )}
          <Botao texto={carregando ? 'Aguarde...' : criar ? 'Criar conta' : 'Entrar'} onPress={enviar} desativado={carregando} />
        </Cartao>
      )}

      <Secao titulo="Como funcionaria de verdade" />
      <Cartao>
        {[
          'Criar um projeto gratuito no Supabase (serviço de banco de dados e login).',
          'Colar no app a URL e a chave pública do projeto.',
          'Criar uma tabela de dados do usuário com proteção por linha: cada pessoa só enxerga os próprios dados.',
          'O app envia os dados ao mudar e baixa tudo quando você entra num aparelho novo.',
        ].map((t, i) => (
          <View key={t} style={[s.item, i > 0 && { marginTop: 10 }]}>
            <Text style={s.numero}>{i + 1}</Text>
            <Text style={[s.corpo, { flex: 1 }]}>{t}</Text>
          </View>
        ))}
      </Cartao>
    </>
  );
}

function Backup() {
  const [codigo, setCodigo] = useState('');
  const [msg, setMsg] = useState('');
  const [colado, setColado] = useState('');
  const [leitura, setLeitura] = useState(null); // resultado de interpretarBackup, aguardando confirmação
  const [resultado, setResultado] = useState('');

  const gerar = () => {
    setCodigo(gerarBackup());
    setMsg('');
  };

  const copiar = async () => {
    try {
      if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(codigo);
        setMsg('Código copiado. Guarde em um lugar seguro (notas, e-mail para você mesmo).');
      } else {
        await Share.share({ message: codigo });
      }
    } catch {
      setMsg('Não deu para copiar sozinho. Segure sobre o texto, selecione tudo e copie.');
    }
  };

  const conferir = () => {
    setResultado('');
    const r = interpretarBackup(colado);
    setLeitura(r);
  };

  const confirmar = async () => {
    await restaurarBackup(leitura.dados);
    setResultado(`Backup restaurado. ${leitura.resumo.join(' · ')}.`);
    setLeitura(null);
    setColado('');
  };

  return (
    <>
      <Aviso texto="Funciona de verdade, só dentro do aparelho: o código aparece na tela e não é enviado nem salvo em lugar nenhum." />

      <Cartao style={{ marginTop: 14 }}>
        <View style={s.linha}>
          <IconeTile nome="content-save-outline" />
          <View style={{ flex: 1 }}>
            <Text style={s.titulo}>Gerar backup</Text>
            <Text style={s.sub}>Cadastro, favoritos, presenças, medidas, personais e sessões. As fotos de evolução não entram.</Text>
          </View>
        </View>
        <Botao texto="Gerar código de backup" onPress={gerar} style={{ marginTop: 14 }} />
        {!!codigo && (
          <>
            <TextInput
              value={codigo}
              onChangeText={() => {}}
              multiline
              selectTextOnFocus
              style={[s.caixa, { height: 150 }, Platform.OS === 'web' && { outlineStyle: 'none' }]}
              accessibilityLabel="Código de backup"
            />
            <Botao texto={Platform.OS === 'web' ? 'Copiar código' : 'Compartilhar código'} variante="secundario" onPress={copiar} style={{ marginTop: 10 }} />
            {!!msg && <Text style={[s.nota, { color: cores.lima }]}>{msg}</Text>}
          </>
        )}
      </Cartao>

      <Secao titulo="Restaurar de um backup" />
      <Cartao>
        <Text style={s.corpo}>Cole abaixo o código que você guardou. Isso substitui os dados atuais do app.</Text>
        <TextInput
          value={colado}
          onChangeText={(t) => { setColado(t); setLeitura(null); setResultado(''); }}
          multiline
          placeholder="Cole aqui o código de backup"
          placeholderTextColor={cores.texto3}
          autoCapitalize="none"
          autoCorrect={false}
          style={[s.caixa, { height: 120 }, Platform.OS === 'web' && { outlineStyle: 'none' }]}
          accessibilityLabel="Colar código de backup"
        />
        {!leitura && <Botao texto="Conferir backup" variante="secundario" desativado={!colado.trim()} onPress={conferir} style={{ marginTop: 10 }} />}

        {leitura && !leitura.ok && <Text style={[s.nota, { color: cores.erro }]}>{leitura.erro}</Text>}

        {leitura?.ok && (
          <View style={{ marginTop: 12 }}>
            <Text style={s.titulo}>Backup válido</Text>
            <Text style={[s.sub, { marginTop: 4 }]}>{leitura.resumo.join(' · ')}</Text>
            <Text style={[s.nota, { color: cores.texto }]}>Restaurar vai substituir os dados atuais. Quer continuar?</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <Botao texto="Cancelar" variante="secundario" onPress={() => setLeitura(null)} style={{ flex: 1 }} />
              <Botao texto="Restaurar" onPress={confirmar} style={{ flex: 1 }} />
            </View>
          </View>
        )}
        {!!resultado && <Text style={[s.nota, { color: cores.lima }]}>{resultado}</Text>}
      </Cartao>
    </>
  );
}

export default function Conta() {
  const [aba, setAba] = useState('nuvem');

  return (
    <Tela titulo="Conta e backup" subtitulo="Duas formas de não perder seus dados" voltar>
      <View style={s.chips}>
        <Chip texto="Conta na nuvem" icone="cloud-outline" ativo={aba === 'nuvem'} onPress={() => setAba('nuvem')} />
        <Chip texto="Backup" icone="content-save-outline" ativo={aba === 'backup'} onPress={() => setAba('backup')} />
      </View>
      <View style={{ marginBottom: 12 }}>
        <Selo texto="Demonstração" destaque />
      </View>

      {aba === 'nuvem' ? <Nuvem /> : <Backup />}

      <Secao titulo="Qual é melhor?" />
      <Cartao style={{ marginBottom: 10 }}>
        <Text style={[s.titulo, { marginBottom: 12 }]}>Conta na nuvem</Text>
        <Lista itens={NUVEM} />
      </Cartao>
      <Cartao>
        <Text style={[s.titulo, { marginBottom: 12 }]}>Backup por código</Text>
        <Lista itens={BACKUP} />
      </Cartao>
      <Text style={s.nota}>
        Resumo: a nuvem é a experiência dos apps de verdade, mas depende de servidor. O backup é simples e sem custo, mas depende de você guardar o código.
      </Text>
    </Tela>
  );
}

const s = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  titulo: { color: cores.texto, fontSize: 16, fontWeight: '800' },
  sub: { color: cores.texto2, fontSize: 13, marginTop: 2, lineHeight: 18 },
  corpo: { color: cores.texto2, fontSize: 14, lineHeight: 21 },
  nota: { color: cores.texto3, fontSize: 13, lineHeight: 19, marginTop: 12 },
  item: { flexDirection: 'row', gap: 10 },
  numero: { width: 22, height: 22, borderRadius: 11, overflow: 'hidden', textAlign: 'center', lineHeight: 22, fontSize: 12, fontWeight: '800', color: cores.fundo, backgroundColor: cores.lima },
  aviso: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, backgroundColor: cores.limaFundo },
  caixa: {
    marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: cores.borda,
    backgroundColor: cores.superficie2, color: cores.texto, fontSize: 12, textAlignVertical: 'top',
  },
});
