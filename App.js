```javascript
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  SafeAreaView,
  Platform,
  StatusBar,
  Alert,
  Linking,
  Share,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

const SUPABASE_URL = 'https://ypeipkfswinhnijpmsvk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_6A25ajqLes4wSUdfLyZKyw_l9NWuymA';
const APP_URL = 'https://bambu-nine.vercel.app';
const LINK_PAGAMENTO_PRO = '';

const NOME_APP = 'Bambu';
const SLOGAN_APP = 'Pequenos hábitos, grandes mudanças';
const LIMITE_GRATIS_GRUPO = 10;
const LIMITE_GRATIS_HABITOS = 10;

const TEMAS = ['#059669', '#18181b', '#7c3aed', '#ea580c', '#2563eb'];
const EMOJIS = ['🏋️', '💧', '📚', '🥗', '🏃', '🧘', '💤', '🇬🇧', '🎸', '💻', '🚶', '🚫', '💰', '☀️'];
const CORES_HABITO = ['#059669', '#18181b', '#0284c7', '#7c3aed', '#d97706', '#e11d48'];
const HORARIOS_RAPIDOS = ['07:00', '09:00', '12:00', '18:00', '21:00'];

const SUGESTOES_RAPIDAS = [
  { nome: 'Corrida 3km', emoji: '🏃', cor: '#ea580c', metaDias: 60 },
  { nome: 'Inglês 15min', emoji: '🇬🇧', cor: '#2563eb', metaDias: 90 },
  { nome: 'Sem Açúcar', emoji: '🚫', cor: '#e11d48', metaDias: 30 },
  { nome: 'Economizar', emoji: '💰', cor: '#059669', metaDias: 180 },
  { nome: 'Caminhada', emoji: '🚶', cor: '#0284c7', metaDias: 60 },
  { nome: 'Acordar cedo', emoji: '☀️', cor: '#d97706', metaDias: 30 },
];

const METAS_DIAS = [7, 14, 21, 30, 60, 90, 180, 365];
const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const gerarIniciais = (nome) => {
  const limpo = (nome || '').trim();
  if (!limpo) return 'VC';
  const partes = limpo.split(/\s+/);
  if (partes.length >= 2) return (partes[0][0] + partes[1][0]).toUpperCase();
  return limpo.slice(0, 2).toUpperCase();
};

const formatarDataISO = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatarDataBR = (iso) => {
  if (!iso) return '';
  const p = String(iso).split('-');
  return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
};

const brParaISO = (br, fallbackISO) => {
  const m = (br || '').trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[2]}-${m[1]}` : fallbackISO;
};

const diasAtrasISO = (dias) => {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return formatarDataISO(d);
};

const gerarSemanas = (ano, mes) => {
  const primeiroDia = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const celulas = [];
  for (let i = 0; i < primeiroDia; i++) celulas.push(null);
  for (let d = 1; d <= totalDias; d++) celulas.push(d);
  while (celulas.length % 7 !== 0) celulas.push(null);
  const semanas = [];
  for (let i = 0; i < celulas.length; i += 7) semanas.push(celulas.slice(i, i + 7));
  return semanas;
};

export default function App() {
  const { width } = useWindowDimensions();
  const telaLarga = width >= 620;
  const hojeObj = new Date();
  const hojeISO = formatarDataISO(hojeObj);
  const amanhaISO = diasAtrasISO(-1);

  const [sessao, setSessao] = useState(null);
  const [modoAuth, setModoAuth] = useState('cadastro');
  const [emailInput, setEmailInput] = useState('');
  const [senhaInput, setSenhaInput] = useState('');
  const [nomeInput, setNomeInput] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [convitePendente, setConvitePendente] = useState(null);

  const [meuNome, setMeuNome] = useState('Você');
  const [minhaFotoUri, setMinhaFotoUri] = useState(null);
  const [ehPro, setEhPro] = useState(false);
  const [motivoPro, setMotivoPro] = useState('');
  const [corTema, setCorTema] = useState(TEMAS[0]);
  const [metaBambuDia, setMetaBambuDia] = useState(3);

  const [aba, setAba] = useState('solo');
  const [telaExtra, setTelaExtra] = useState(null);
  const [subSolo, setSubSolo] = useState('metas');
  const [subGrupo, setSubGrupo] = useState('metas');
  const [habitoExpandidoId, setHabitoExpandidoId] = useState(null);
  const [editandoHabitoId, setEditandoHabitoId] = useState(null);
  const [modoExcluir, setModoExcluir] = useState(false);
  const [mostrarCores, setMostrarCores] = useState(false);
  const [mostrarFiltroCal, setMostrarFiltroCal] = useState(false);
  const [opcoesGrupoAbertas, setOpcoesGrupoAbertas] = useState(false);
  const [confirmandoExcluirGrupo, setConfirmandoExcluirGrupo] = useState(false);
  const [opcoesBambuAbertas, setOpcoesBambuAbertas] = useState(false);
  const [filtroProgresso, setFiltroProgresso] = useState('todos');

  const [comentarioAbertoId, setComentarioAbertoId] = useState(null);
  const [textoComentario, setTextoComentario] = useState('');
  const [mesCal, setMesCal] = useState(hojeObj.getMonth());
  const [anoCal, setAnoCal] = useState(hojeObj.getFullYear());
  const [diaSelecionadoISO, setDiaSelecionadoISO] = useState(hojeISO);
  const [filtroCalHabitoId, setFiltroCalHabitoId] = useState('todos');

  const [grupos, setGrupos] = useState([]);
  const [grupoAtivoId, setGrupoAtivoId] = useState(null);
  const [ranking, setRanking] = useState([]);
  const [habitos, setHabitos] = useState([]);
  const [registros, setRegistros] = useState([]);
  const [comentariosMap, setComentariosMap] = useState({});

  const [novoGrupoNome, setNovoGrupoNome] = useState('');
  const [novoGrupoMeta, setNovoGrupoMeta] = useState(90);
  const [novoGrupoMetaCustom, setNovoGrupoMetaCustom] = useState('');
  const [codigoEntrada, setCodigoEntrada] = useState('');

  const [novoNome, setNovoNome] = useState('');
  const [novoEmoji, setNovoEmoji] = useState(EMOJIS[4]);
  const [novaCor, setNovaCor] = useState(CORES_HABITO[0]);
  const [novoTipo, setNovoTipo] = useState('solo');
  const [novaMetaDias, setNovaMetaDias] = useState(60);
  const [novaMetaCustom, setNovaMetaCustom] = useState('');
  const [novaDataInicioBR, setNovaDataInicioBR] = useState(formatarDataBR(hojeISO));
  const [novoHorario, setNovoHorario] = useState('08:00');
  const [novoLembrete, setNovoLembrete] = useState(true);

  const [habitoSelecionadoId, setHabitoSelecionadoId] = useState(null);
  const [legenda, setLegenda] = useState('');
  const [fotoUri, setFotoUri] = useState(null);

  const minhasIniciais = gerarIniciais(meuNome);
  const grupoAtivo = grupos.find((g) => g.id === grupoAtivoId) || grupos[0] || null;
  const linkConviteAtual = grupoAtivo
    ? `${APP_URL}/?convite=${grupoAtivo.codigo}`
    : APP_URL;

  const mostrarAviso = (titulo, mensagem) => {
    if (Platform.OS === 'web') window.alert(mensagem);
    else Alert.alert(titulo, mensagem);
  };

  const sbReq = async (caminho, metodo = 'GET', body = null, token = sessao?.access_token, extraHeaders = {}) => {
    const headers = {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
      ...extraHeaders,
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${SUPABASE_URL}${caminho}`, {
      method: metodo,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const texto = await res.text();
    let dados = null;
    try { dados = texto ? JSON.parse(texto) : null; } catch (e) { dados = texto; }

    if (!res.ok) {
      if (res.status === 401 && token) {
        sairDaConta();
        throw new Error('Sessão expirada. Entre novamente.');
      }
      const msg = (dados && (dados.message || dados.msg || dados.error_description)) || 'Erro na conexão.';
      throw new Error(msg);
    }
    return dados;
  };

  const uploadFotoStorage = async (uri, pasta, token = sessao?.access_token) => {
    if (!uri) return null;
    if (uri.startsWith('http://') || uri.startsWith('https://')) return uri;

    const nomeArq = `${sessao.user.id}/${pasta}-${Date.now()}.jpg`;
    const urlUpload = `${SUPABASE_URL}/storage/v1/object/fotos/${nomeArq}`;

    let bodyUpload;
    const headers = {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token}`,
    };

    if (Platform.OS === 'web') {
      const resp = await fetch(uri);
      const blob = await resp.blob();
      headers['Content-Type'] = blob.type || 'image/jpeg';
      bodyUpload = blob;
    } else {
      const form = new FormData();
      form.append('file', { uri, name: 'foto.jpg', type: 'image/jpeg' });
      bodyUpload = form;
    }

    const res = await fetch(urlUpload, { method: 'POST', headers, body: bodyUpload });
    if (!res.ok) {
      const errTxt = await res.text();
      throw new Error('Falha ao enviar foto: ' + errTxt);
    }
    return `${SUPABASE_URL}/storage/v1/object/public/fotos/${nomeArq}`;
  };

  const salvarSessaoLocal = (s) => {
    if (Platform.OS === 'web') {
      try {
        if (s) window.localStorage.setItem('bambu_sessao', JSON.stringify(s));
        else window.localStorage.removeItem('bambu_sessao');
      } catch (e) {}
    }
  };

  const tentarEntrarPorConvite = async (cod, authData, usuarioEhPro = false) => {
    try {
      const limpo = (cod || '').trim().toUpperCase();
      if (!limpo || !authData?.access_token) return null;
      const tk = authData.access_token;
      const encontrados = await sbReq(`/rest/v1/groups?codigo=eq.${encodeURIComponent(limpo)}&select=*`, 'GET', null, tk);
      if (!encontrados || encontrados.length === 0) return null;

      const g = encontrados[0];
      const membrosAtuais = await sbReq(`/rest/v1/group_members?group_id=eq.${g.id}&select=user_id`, 'GET', null, tk);
      const jaEsta = (membrosAtuais || []).some((m) => m.user_id === authData.user.id);

      if (!jaEsta) {
        if (!usuarioEhPro && (membrosAtuais || []).length >= LIMITE_GRATIS_GRUPO) {
          abrirTelaPro(`O grupo "${g.nome}" já atingiu o limite de ${LIMITE_GRATIS_GRUPO} pessoas.`);
          return null;
        }
        await sbReq('/rest/v1/group_members', 'POST', {
          group_id: g.id,
          user_id: authData.user.id,
          pontos: 0,
          streak: 0,
        }, tk);
      }
      setAba('grupos');
      setConvitePendente(null);
      return g.id;
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      let codUrl = null;
      try {
        const params = new URLSearchParams(window.location.search);
        const c = params.get('convite');
        if (c) {
          codUrl = c.trim().toUpperCase();
          setConvitePendente(codUrl);
          setCodigoEntrada(codUrl);
        }
      } catch (e) {}

      try {
        const salva = window.localStorage.getItem('bambu_sessao');
        if (salva) {
          const parsed = JSON.parse(salva);
          if (parsed?.access_token && parsed?.user?.id) {
            setSessao(parsed);
            (async () => {
              let gid = null;
              if (codUrl) gid = await tentarEntrarPorConvite(codUrl, parsed, false);
              await carregarTudo(parsed, gid);
            })();
          }
        }
      } catch (e) {}
    }
  }, []);

  const carregarTudo = async (sAtual = sessao, gidOpcional = grupoAtivoId) => {
    if (!sAtual?.access_token) return;
    setCarregando(true);
    try {
      const uid = sAtual.user.id;
      const tk = sAtual.access_token;

      const perfis = await sbReq(`/rest/v1/profiles?id=eq.${uid}&select=*`, 'GET', null, tk);
      if (perfis && perfis.length > 0) {
        const p = perfis[0];
        setMeuNome(p.nome || 'Você');
        setNomeInput(p.nome || '');
        setMinhaFotoUri(p.foto_url || null);
        setEhPro(!!p.eh_pro);
        setCorTema(p.tema || TEMAS[0]);
        setMetaBambuDia(p.meta_bambu_dia || 3);
      }

      const habs = await sbReq(`/rest/v1/habits?user_id=eq.${uid}&order=criado_em.asc`, 'GET', null, tk);
      setHabitos(habs || []);

      const meusMembros = await sbReq(
        `/rest/v1/group_members?user_id=eq.${uid}&select=group_id,groups(*)`,
        'GET',
        null,
        tk
      );
      const listaGrupos = [];
      for (const m of meusMembros || []) {
        if (m.groups) {
          const todosMem = await sbReq(`/rest/v1/group_members?group_id=eq.${m.groups.id}&select=id`, 'GET', null, tk);
          listaGrupos.push({ ...m.groups, membros: (todosMem || []).length });
        }
      }
      setGrupos(listaGrupos);
      const gidAtivo = listaGrupos.find((g) => g.id === gidOpcional)?.id || listaGrupos[0]?.id || null;
      setGrupoAtivoId(gidAtivo);

      if (gidAtivo) {
        const rk = await sbReq(
          `/rest/v1/group_members?group_id=eq.${gidAtivo}&select=*,profiles(nome,foto_url)&order=pontos.desc`,
          'GET',
          null,
          tk
        );
        setRanking(rk || []);
      } else {
        setRanking([]);
      }

      const chks = await sbReq(
        `/rest/v1/checkins?select=*,profiles(nome,foto_url),habits(nome,emoji,cor)&order=criado_em.desc`,
        'GET',
        null,
        tk
      );
      setRegistros(chks || []);

      const coms = await sbReq(`/rest/v1/comments?select=*,profiles(nome)&order=criado_em.asc`, 'GET', null, tk);
      const mapa = {};
      (coms || []).forEach((c) => {
        if (!mapa[c.checkin_id]) mapa[c.checkin_id] = [];
        mapa[c.checkin_id].push(c);
      });
      setComentariosMap(mapa);
    } catch (e) {
      mostrarAviso('Aviso', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const autenticar = async () => {
    if (!emailInput.trim() || senhaInput.length < 6) {
      return mostrarAviso('Dados incompletos', 'Digite um e-mail válido e senha com pelo menos 6 dígitos.');
    }
    setCarregando(true);
    try {
      let authData;
      if (modoAuth === 'cadastro') {
        authData = await sbReq('/auth/v1/signup', 'POST', {
          email: emailInput.trim(),
          password: senhaInput,
        }, null);

        if (!authData?.access_token) {
          throw new Error('Desmarque "Confirm email" no Supabase Authentication > Sign In / Providers.');
        }

        const nomeFinal = nomeInput.trim() || emailInput.split('@')[0];
        await sbReq(
          '/rest/v1/profiles',
          'POST',
          { id: authData.user.id, nome: nomeFinal, tema: corTema, meta_bambu_dia: 3 },
          authData.access_token,
          { Prefer: 'resolution=merge-duplicates,return=representation' }
        );
      } else {
        authData = await sbReq('/auth/v1/token?grant_type=password', 'POST', {
          email: emailInput.trim(),
          password: senhaInput,
        }, null);
      }

      setSessao(authData);
      salvarSessaoLocal(authData);
      let gidConvite = null;
      if (convitePendente) {
        gidConvite = await tentarEntrarPorConvite(convitePendente, authData, false);
      }
      await carregarTudo(authData, gidConvite);
    } catch (e) {
      mostrarAviso('Ops', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const sairDaConta = () => {
    setSessao(null);
    salvarSessaoLocal(null);
    setHabitos([]);
    setRegistros([]);
    setGrupos([]);
    setRanking([]);
    setTelaExtra(null);
  };

  const selecionarImagem = (aoEscolher) => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => aoEscolher(reader.result);
          reader.readAsDataURL(file);
        }
      };
      input.click();
    } else {
      aoEscolher('https://picsum.photos/seed/' + Date.now() + '/400/400');
    }
  };

  const salvarPerfil = async () => {
    setCarregando(true);
    try {
      const nomeFinal = nomeInput.trim() || 'Você';
      let urlFoto = minhaFotoUri;
      if (minhaFotoUri && !minhaFotoUri.startsWith('http')) {
        urlFoto = await uploadFotoStorage(minhaFotoUri, 'perfil');
      }
      await sbReq(`/rest/v1/profiles?id=eq.${sessao.user.id}`, 'PATCH', { nome: nomeFinal, foto_url: urlFoto });
      setMeuNome(nomeFinal);
      setMinhaFotoUri(urlFoto);
      setTelaExtra(null);
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const trocarCorTema = async (novaCor) => {
    setCorTema(novaCor);
    setMostrarCores(false);
    if (sessao) {
      try { await sbReq(`/rest/v1/profiles?id=eq.${sessao.user.id}`, 'PATCH', { tema: novaCor }); } catch (e) {}
    }
  };

  const atualizarMetaBambu = async (qtd) => {
    setMetaBambuDia(qtd);
    setOpcoesBambuAbertas(false);
    if (sessao) {
      try { await sbReq(`/rest/v1/profiles?id=eq.${sessao.user.id}`, 'PATCH', { meta_bambu_dia: qtd }); } catch (e) {}
    }
  };

  const abrirTelaPro = (motivo) => {
    setMotivoPro(motivo || '');
    setTelaExtra('pro');
  };

  const abrirAssinaturaPro = async () => {
    if (LINK_PAGAMENTO_PRO && LINK_PAGAMENTO_PRO.startsWith('http')) {
      try { await Linking.openURL(LINK_PAGAMENTO_PRO); }
      catch (e) { mostrarAviso('Ops', 'Não foi possível abrir o link de assinatura.'); }
    } else {
      mostrarAviso('Bambu Pro', 'Assinaturas em breve disponíveis!');
    }
  };

  const verificarLimiteGrupo = (grupoAlvo = grupoAtivo) => {
    if (!grupoAlvo) return false;
    if (!ehPro && grupoAlvo.membros >= LIMITE_GRATIS_GRUPO) {
      abrirTelaPro(`O grupo "${grupoAlvo.nome}" atingiu o limite de ${LIMITE_GRATIS_GRUPO} pessoas do plano grátis.`);
      return false;
    }
    return true;
  };

  const verificarLimiteHabitos = () => {
    if (!ehPro && habitos.length >= LIMITE_GRATIS_HABITOS) {
      abrirTelaPro(`Você atingiu o limite de ${LIMITE_GRATIS_HABITOS} hábitos do plano grátis.`);
      return false;
    }
    return true;
  };

  const copiarLinkConvite = async () => {
    if (!verificarLimiteGrupo()) return;
    const msg = `🐼 Entre no grupo "${grupoAtivo.nome}" no ${NOME_APP}!\nAcesse: ${linkConviteAtual}\nCódigo: ${grupoAtivo.codigo}`;
    if (Platform.OS === 'web') {
      try {
        if (navigator && navigator.clipboard) {
          await navigator.clipboard.writeText(msg);
          mostrarAviso('Copiado!', msg);
          return;
        }
      } catch (e) {}
      window.prompt('Copie o convite:', msg);
    } else {
      try { await Share.share({ message: msg }); } catch (e) { mostrarAviso('Convite', `Código: ${grupoAtivo.codigo}`); }
    }
  };

  const enviarWhatsApp = async () => {
    if (!verificarLimiteGrupo()) return;
    const texto = `🐼 Bora cultivar hábitos juntos no *${NOME_APP}*!\nGrupo: *${grupoAtivo.nome}*\nEntre pelo link: ${linkConviteAtual}\nOu use o código: *${grupoAtivo.codigo}*`;
    try { await Linking.openURL(`https://wa.me/?text=${encodeURIComponent(texto)}`); }
    catch (e) { mostrarAviso('Ops', 'Use o botão Convidar.'); }
  };

  const criarNovoGrupo = async () => {
    if (!novoGrupoNome.trim()) return mostrarAviso('Nome vazio', 'Digite um nome para o grupo.');
    setCarregando(true);
    try {
      const metaFinal = parseInt(novoGrupoMetaCustom, 10) > 0 ? parseInt(novoGrupoMetaCustom, 10) : novoGrupoMeta;
      const prefixo = novoGrupoNome.trim().replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() || 'BAMB';
      const codigo = `${prefixo}-${Math.floor(100 + Math.random() * 900)}`;

      const criados = await sbReq(
        '/rest/v1/groups',
        'POST',
        { nome: novoGrupoNome.trim(), codigo, meta_dias: metaFinal, criado_por: sessao.user.id },
        sessao.access_token,
        { Prefer: 'return=representation' }
      );
      const grupoCriado = criados[0];

      await sbReq('/rest/v1/group_members', 'POST', {
        group_id: grupoCriado.id,
        user_id: sessao.user.id,
        pontos: 0,
        streak: 0,
      });

      setNovoGrupoNome('');
      setNovoGrupoMetaCustom('');
      setConfirmandoExcluirGrupo(false);
      setTelaExtra(null);
      await carregarTudo(sessao, grupoCriado.id);
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const entrarPorCodigo = async () => {
    if (!codigoEntrada.trim()) return mostrarAviso('Código vazio', 'Digite o código do grupo.');
    setCarregando(true);
    try {
      const limpo = codigoEntrada.trim().split('convite=').pop().split('/').pop().toUpperCase();
      const encontrados = await sbReq(`/rest/v1/groups?codigo=eq.${encodeURIComponent(limpo)}&select=*`);
      if (!encontrados || encontrados.length === 0) throw new Error('Grupo não encontrado com esse código.');

      const g = encontrados[0];
      const membrosAtuais = await sbReq(`/rest/v1/group_members?group_id=eq.${g.id}&select=user_id`);
      const jaEsta = (membrosAtuais || []).some((m) => m.user_id === sessao.user.id);

      if (!jaEsta) {
        if (!ehPro && (membrosAtuais || []).length >= LIMITE_GRATIS_GRUPO) {
          setCarregando(false);
          return abrirTelaPro(`O grupo "${g.nome}" já atingiu o limite de ${LIMITE_GRATIS_GRUPO} pessoas.`);
        }
        await sbReq('/rest/v1/group_members', 'POST', {
          group_id: g.id,
          user_id: sessao.user.id,
          pontos: 0,
          streak: 0,
        });
      }

      setCodigoEntrada('');
      setConfirmandoExcluirGrupo(false);
      setTelaExtra(null);
      await carregarTudo(sessao, g.id);
      mostrarAviso('Conectado!', `Você está no grupo "${g.nome}"!`);
    } catch (e) {
      mostrarAviso('Ops', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const executarSaidaOuExclusao = async () => {
    if (!grupoAtivo) return;
    const souDono = grupoAtivo.criado_por === sessao.user.id;
    setCarregando(true);
    try {
      if (souDono) {
        await sbReq(`/rest/v1/groups?id=eq.${grupoAtivo.id}`, 'DELETE');
      } else {
        await sbReq(`/rest/v1/group_members?group_id=eq.${grupoAtivo.id}&user_id=eq.${sessao.user.id}`, 'DELETE');
      }
      setConfirmandoExcluirGrupo(false);
      setOpcoesGrupoAbertas(false);
      await carregarTudo(sessao, null);
      mostrarAviso('Pronto!', souDono ? 'Grupo excluído!' : 'Você saiu do grupo.');
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const abrirNovoHabito = (tipoPadrao) => {
    if (!verificarLimiteHabitos()) return;
    if (tipoPadrao === 'grupo' && !grupoAtivo) {
      return mostrarAviso('Sem grupo', 'Crie ou entre em um grupo primeiro ali em cima!');
    }
    setEditandoHabitoId(null);
    setNovoNome('');
    setNovoEmoji(EMOJIS[4]);
    setNovaCor(CORES_HABITO[0]);
    setNovoTipo(tipoPadrao);
    setNovaMetaDias(60);
    setNovaMetaCustom('');
    setNovaDataInicioBR(formatarDataBR(hojeISO));
    setNovoHorario('08:00');
    setNovoLembrete(true);
    setTelaExtra('novoHabito');
  };

  const abrirEditarHabito = (h) => {
    setEditandoHabitoId(h.id);
    setNovoNome(h.nome);
    setNovoEmoji(h.emoji);
    setNovaCor(h.cor);
    setNovoTipo(h.tipo);
    if (METAS_DIAS.includes(h.meta_dias)) {
      setNovaMetaDias(h.meta_dias);
      setNovaMetaCustom('');
    } else {
      setNovaMetaDias(60);
      setNovaMetaCustom(String(h.meta_dias));
    }
    setNovaDataInicioBR(formatarDataBR(h.data_inicio || hojeISO));
    setNovoHorario(h.horario || '08:00');
    setNovoLembrete(!!h.lembrete);
    setHabitoExpandidoId(null);
    setTelaExtra('novoHabito');
  };

  const salvarHabito = async () => {
    if (!novoNome.trim()) return mostrarAviso('Nome vazio', 'Digite o nome da meta.');
    const metaFinal = parseInt(novaMetaCustom, 10) > 0 ? parseInt(novaMetaCustom, 10) : novaMetaDias;
    const dados = {
      user_id: sessao.user.id,
      group_id: novoTipo === 'grupo' ? grupoAtivo?.id || null : null,
      nome: novoNome.trim(),
      emoji: novoEmoji,
      cor: novaCor,
      tipo: novoTipo,
      meta_dias: metaFinal,
      data_inicio: brParaISO(novaDataInicioBR, hojeISO),
      horario: novoHorario.trim() || '08:00',
      lembrete: novoLembrete,
    };

    setCarregando(true);
    try {
      if (editandoHabitoId) {
        await sbReq(`/rest/v1/habits?id=eq.${editandoHabitoId}`, 'PATCH', dados);
      } else {
        if (!verificarLimiteHabitos()) { setCarregando(false); return; }
        await sbReq('/rest/v1/habits', 'POST', dados);
      }
      setEditandoHabitoId(null);
      setTelaExtra(null);
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const adicionarSugestao = async (sug) => {
    if (!verificarLimiteHabitos()) return;
    if (habitos.some((h) => h.nome.toLowerCase() === sug.nome.toLowerCase())) {
      return mostrarAviso('Já existe', `Você já tem "${sug.nome}".`);
    }
    setCarregando(true);
    try {
      await sbReq('/rest/v1/habits', 'POST', {
        user_id: sessao.user.id,
        group_id: novoTipo === 'grupo' ? grupoAtivo?.id || null : null,
        nome: sug.nome,
        emoji: sug.emoji,
        cor: sug.cor,
        tipo: novoTipo,
        meta_dias: sug.metaDias,
        data_inicio: brParaISO(novaDataInicioBR, hojeISO),
        horario: novoHorario.trim() || '08:00',
        lembrete: novoLembrete,
      });
      setTelaExtra(null);
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const removerHabito = async (id) => {
    setCarregando(true);
    try {
      await sbReq(`/rest/v1/habits?id=eq.${id}`, 'DELETE');
      setHabitoExpandidoId(null);
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const zerarUmHabito = async (habito) => {
    setCarregando(true);
    try {
      await sbReq(`/rest/v1/checkins?user_id=eq.${sessao.user.id}&habit_id=eq.${habito.id}`, 'DELETE');
      setHabitoExpandidoId(null);
      await carregarTudo();
      mostrarAviso('Zerado', `"${habito.nome}" reiniciado para 0 dias.`);
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const zerarTodoProgresso = async () => {
    setCarregando(true);
    try {
      await sbReq(`/rest/v1/checkins?user_id=eq.${sessao.user.id}`, 'DELETE');
      await sbReq(`/rest/v1/group_members?user_id=eq.${sessao.user.id}`, 'PATCH', { pontos: 0, streak: 0 });
      setTelaExtra(null);
      await carregarTudo();
      mostrarAviso('Zerado!', 'Todo o seu progresso voltou ao zero.');
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const comecarTudoVazio = async () => {
    setCarregando(true);
    try {
      await sbReq(`/rest/v1/checkins?user_id=eq.${sessao.user.id}`, 'DELETE');
      await sbReq(`/rest/v1/habits?user_id=eq.${sessao.user.id}`, 'DELETE');
      setTelaExtra(null);
      await carregarTudo();
      mostrarAviso('Limpo!', 'Todos os hábitos e registros foram apagados.');
    } catch (e) {
      mostrarAviso('Erro', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const abrirCheckinPara = (habitoId) => {
    if (habitos.length === 0) return mostrarAviso('Sem hábitos', 'Crie um hábito primeiro.');
    setHabitoSelecionadoId(habitoId || habitos[0].id);
    setFotoUri(null);
    setLegenda('');
    setTelaExtra('checkin');
  };

  const marcarRapido = async (habito) => {
    const existente = registros.find(
      (r) => r.user_id === sessao.user.id && r.habit_id === habito.id && r.data_iso === hojeISO
    );
    try {
      if (existente) {
        await sbReq(`/rest/v1/checkins?id=eq.${existente.id}`, 'DELETE');
      } else {
        await sbReq('/rest/v1/checkins', 'POST', {
          user_id: sessao.user.id,
          habit_id: habito.id,
          group_id: habito.tipo === 'grupo' ? grupoAtivo?.id || null : null,
          data_iso: hojeISO,
          tipo: habito.tipo,
          legenda: 'Concluído hoje.',
          foto_url: null,
        });
      }
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    }
  };

  const publicarCheckin = async () => {
    if (!fotoUri) return mostrarAviso('Falta a foto', 'Escolha uma foto.');
    const habitoObj = habitos.find((h) => h.id === habitoSelecionadoId) || habitos[0];
    setCarregando(true);
    try {
      const urlPublica = await uploadFotoStorage(fotoUri, 'checkin');
      const gid = habitoObj.tipo === 'grupo' ? (habitoObj.group_id || grupoAtivo?.id || null) : null;

      await sbReq('/rest/v1/checkins', 'POST', {
        user_id: sessao.user.id,
        habit_id: habitoObj.id,
        group_id: gid,
        data_iso: hojeISO,
        tipo: habitoObj.tipo,
        legenda: legenda.trim() || 'Concluído hoje!',
        foto_url: urlPublica,
      });

      if (habitoObj.tipo === 'grupo' && gid) {
        const meuMem = ranking.find((m) => m.user_id === sessao.user.id && m.group_id === gid);
        if (meuMem) {
          await sbReq(`/rest/v1/group_members?id=eq.${meuMem.id}`, 'PATCH', {
            pontos: meuMem.pontos + 1,
            streak: meuMem.streak + 1,
          });
        }
        setAba('grupos');
        setSubGrupo('feed');
      } else {
        setAba('solo');
        setSubSolo('diario');
      }

      setLegenda('');
      setFotoUri(null);
      setTelaExtra(null);
      await carregarTudo(sessao, gid || grupoAtivoId);
    } catch (e) {
      mostrarAviso('Erro ao enviar', e.message);
    } finally {
      setCarregando(false);
    }
  };

  const removerFoto = async (regId) => {
    try {
      await sbReq(`/rest/v1/checkins?id=eq.${regId}`, 'PATCH', { foto_url: null });
      if (comentarioAbertoId === regId) setComentarioAbertoId(null);
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    }
  };

  const reagir = async (regId) => {
    try {
      await sbReq('/rest/v1/rpc/dar_fogo', 'POST', { p_checkin_id: regId });
      setRegistros(registros.map((r) => (r.id === regId ? { ...r, reacoes: (r.reacoes || 0) + 1 } : r)));
    } catch (e) {}
  };

  const adicionarComentario = async (regId) => {
    if (!textoComentario.trim()) return;
    try {
      await sbReq('/rest/v1/comments', 'POST', {
        checkin_id: regId,
        user_id: sessao.user.id,
        texto: textoComentario.trim(),
      });
      setTextoComentario('');
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    }
  };

  const removerComentario = async (comId) => {
    try {
      await sbReq(`/rest/v1/comments?id=eq.${comId}`, 'DELETE');
      await carregarTudo();
    } catch (e) {
      mostrarAviso('Erro', e.message);
    }
  };

  const mudarMes = (dir) => {
    let m = mesCal + dir;
    let a = anoCal;
    if (m < 0) { m = 11; a -= 1; } else if (m > 11) { m = 0; a += 1; }
    setMesCal(m);
    setAnoCal(a);
  };

  const renderAvatar = (ehMeu, nomeAutor, fotoUrl, corFundo) => {
    const uriFinal = ehMeu ? minhaFotoUri : fotoUrl;
    if (uriFinal) return <Image source={{ uri: uriFinal }} style={styles.avatar} />;
    return (
      <View style={[styles.avatar, { backgroundColor: corFundo || corTema }]}>
        <Text style={styles.avatarTexto}>{gerarIniciais(ehMeu ? meuNome : nomeAutor)}</Text>
      </View>
    );
  };

  const renderRamoBambu = (estiloPosicao, espelhado = false) => (
    <View pointerEvents="none" style={[styles.ramoContainer, estiloPosicao, espelhado && { transform: [{ scaleX: -1 }] }]}>
      <View style={styles.cauleDecor}>
        <View style={[styles.folhaDecor, { top: 10, left: -16, transform: [{ rotate: '-32deg' }] }]} />
        <View style={[styles.folhaDecor, { top: 22, left: -12, width: 15, transform: [{ rotate: '-10deg' }] }]} />
        <View style={[styles.folhaDecor, { top: 38, right: -16, transform: [{ rotate: '30deg' }] }]} />
        <View style={styles.gomoDecor} />
        <View style={styles.noDecor} />
        <View style={styles.gomoDecor} />
        <View style={styles.noDecor} />
        <View style={styles.gomoDecor} />
        <View style={styles.noDecor} />
        <View style={styles.gomoDecor} />
      </View>
      <View style={[styles.cauleDecor, { marginLeft: 7, transform: [{ rotate: '7deg' }] }]}>
        <View style={[styles.folhaDecor, { top: 6, right: -15, transform: [{ rotate: '34deg' }] }]} />
        <View style={[styles.gomoDecor, { width: 6, height: 18 }]} />
        <View style={[styles.noDecor, { width: 9 }]} />
        <View style={[styles.gomoDecor, { width: 6, height: 18 }]} />
        <View style={[styles.noDecor, { width: 9 }]} />
        <View style={[styles.gomoDecor, { width: 6, height: 18 }]} />
      </View>
    </View>
  );

  const renderBambuCultivo = (nivel) => {
    const gomos = Math.min(5, Math.max(1, nivel + 1));
    return (
      <View style={styles.cultivoIlustracao}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
          <View style={{ alignItems: 'center' }}>
            {Array.from({ length: gomos }).map((_, idx) => (
              <View key={idx} style={{ alignItems: 'center' }}>
                {(idx === 0 || idx % 2 === 1) && (
                  <View
                    style={[
                      styles.folhaCultivo,
                      idx % 2 === 0 ? { left: -13, transform: [{ rotate: '-32deg' }] } : { right: -13, transform: [{ rotate: '32deg' }] },
                    ]}
                  />
                )}
                <View style={[styles.gomoCultivo, idx === 0 && { backgroundColor: '#16a34a' }]} />
                <View style={styles.noCultivo} />
              </View>
            ))}
          </View>
          {nivel >= 2 && (
            <View style={{ alignItems: 'center', marginLeft: 5 }}>
              <View style={[styles.folhaCultivo, { right: -11, width: 11, height: 5, transform: [{ rotate: '28deg' }] }]} />
              <View style={[styles.gomoCultivo, { width: 6, height: 9, backgroundColor: '#22c55e' }]} />
              <View style={[styles.noCultivo, { width: 9 }]} />
              <View style={[styles.gomoCultivo, { width: 6, height: 9 }]} />
            </View>
          )}
        </View>
        <View style={styles.vasoBorda} />
        <View style={styles.vasoCorpo} />
      </View>
    );
  };

  const uid = sessao?.user?.id;
  const meusRegistros = registros.filter((r) => r.user_id === uid);
  const mapaHabitosPorDia = {};
  meusRegistros.forEach((r) => {
    if (!mapaHabitosPorDia[r.data_iso]) mapaHabitosPorDia[r.data_iso] = new Set();
    mapaHabitosPorDia[r.data_iso].add(r.habit_id);
  });

  const feitosHojeTotal = mapaHabitosPorDia[hojeISO] ? mapaHabitosPorDia[hojeISO].size : 0;
  const diasCrescimentoBambu = Object.values(mapaHabitosPorDia).filter((s) => s.size >= metaBambuDia).length;
  const bambuCresceuHoje = feitosHojeTotal >= metaBambuDia;

  const nomeEstagioBambu = (n) => {
    if (n === 0) return 'Semente';
    if (n === 1) return 'Broto';
    if (n <= 3) return 'Bambu Jovem';
    if (n <= 6) return 'Bambu Forte';
    return 'Bambuzal';
  };

  const contarDiasHabito = (id) => new Set(meusRegistros.filter((r) => r.habit_id === id).map((r) => r.data_iso)).size;
  const estaFeitoHoje = (id) => meusRegistros.some((r) => r.habit_id === id && r.data_iso === hojeISO);

  const habitosSolo = habitos.filter((h) => h.tipo === 'solo');
  const habitosGrupo = habitos.filter((h) => h.tipo === 'grupo');
  const postsGrupo = registros.filter((r) => r.tipo === 'grupo' && r.group_id === grupoAtivo?.id && !!r.foto_url);
  const diarioSolo = registros.filter((r) => r.tipo === 'solo' && r.user_id === uid && !!r.foto_url);
  const habitoEmCheckin = habitos.find((h) => h.id === habitoSelecionadoId) || habitos[0];

  const semanasCalendario = gerarSemanas(anoCal, mesCal);
  const registrosCalFiltrados = meusRegistros.filter((r) =>
    filtroCalHabitoId === 'todos' ? true : r.habit_id === filtroCalHabitoId
  );
  const registrosDoDiaSelecionado = registrosCalFiltrados.filter((r) => r.data_iso === diaSelecionadoISO);
  const prefixoMes = `${anoCal}-${String(mesCal + 1).padStart(2, '0')}`;
  const diasAtivosNoMes = new Set(
    registrosCalFiltrados.filter((r) => r.data_iso.startsWith(prefixoMes)).map((r) => r.data_iso)
  ).size;
  const totalDiasMes = new Date(anoCal, mesCal + 1, 0).getDate();
  const pctMes = Math.round((diasAtivosNoMes / totalDiasMes) * 100);
  const fotosNoMes = registrosCalFiltrados.filter((r) => r.data_iso.startsWith(prefixoMes) && !!r.foto_url).length;
  const habitosProgresso = habitos.filter((h) => (filtroProgresso === 'todos' ? true : h.tipo === filtroProgresso));

  const renderFotoCard = (post, ehGrupo) => {
    const aberto = comentarioAbertoId === post.id;
    const listaCom = comentariosMap[post.id] || [];
    const ehMeu = post.user_id === uid;
    const habInfo = post.habits || {};
    const autorInfo = post.profiles || {};

    return (
      <View key={post.id} style={styles.postCard}>
        <View style={styles.postTopo}>
          {ehGrupo && renderAvatar(ehMeu, autorInfo.nome, autorInfo.foto_url, '#52525b')}
          <View style={{ flex: 1 }}>
            <Text style={styles.postAutor}>
              {ehGrupo ? (ehMeu ? meuNome : autorInfo.nome || 'Amigo') : `${habInfo.emoji || '🌱'} ${habInfo.nome || 'Hábito'}`}
            </Text>
            <Text style={styles.subtitulo}>{formatarDataBR(post.data_iso)}</Text>
          </View>
          {ehGrupo && (
            <Text style={{ color: habInfo.cor || corTema, fontSize: 12, fontWeight: '600', marginRight: 8 }}>
              {habInfo.emoji} {habInfo.nome}
            </Text>
          )}
          {ehMeu && (
            <TouchableOpacity onPress={() => removerFoto(post.id)} style={styles.btnRemoverFoto}>
              <Text style={styles.btnRemoverFotoTexto}>Remover foto</Text>
            </TouchableOpacity>
          )}
        </View>

        <Image source={{ uri: post.foto_url }} style={styles.postFoto} />

        <View style={styles.postRodape}>
          <Text style={[styles.postLegenda, { flex: 1 }]}>{post.legenda}</Text>
          <TouchableOpacity style={styles.btnReacao} onPress={() => setComentarioAbertoId(aberto ? null : post.id)}>
            <Text style={styles.reacaoTexto}>💬 {listaCom.length}</Text>
          </TouchableOpacity>
          {ehGrupo && (
            <TouchableOpacity style={styles.btnReacao} onPress={() => reagir(post.id)}>
              <Text style={styles.reacaoTexto}>🔥 {post.reacoes || 0}</Text>
            </TouchableOpacity>
          )}
        </View>

        {aberto && (
          <View style={styles.comentariosBox}>
            {listaCom.length === 0 ? (
              <Text style={styles.hintTexto}>Nenhum comentário ainda.</Text>
            ) : (
              listaCom.map((c) => (
                <View key={c.id} style={styles.comentarioItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.comentarioAutor}>{c.profiles?.nome || 'Usuário'}</Text>
                    <Text style={styles.comentarioTexto}>{c.texto}</Text>
                  </View>
                  {c.user_id === uid && (
                    <TouchableOpacity onPress={() => removerComentario(c.id)}>
                      <Text style={{ color: '#dc2626', fontSize: 11, fontWeight: '600' }}>Apagar</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
            <View style={styles.comentarioInputLinha}>
              <TextInput
                style={styles.comentarioInput}
                placeholder="Escrever comentário..."
                placeholderTextColor="#a1a1aa"
                value={textoComentario}
                onChangeText={setTextoComentario}
              />
              <TouchableOpacity style={[styles.btnEnviarCom, { backgroundColor: corTema }]} onPress={() => adicionarComentario(post.id)}>
                <Text style={styles.btnEnviarComTexto}>Enviar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderHabitoLinha = (h) => {
    const diasFeitos = contarDiasHabito(h.id);
    const metaSegura = Math.max(1, h.meta_dias || 1);
    const pct = Math.min(100, Math.round((diasFeitos / metaSegura) * 100));
    const faltam = Math.max(0, metaSegura - diasFeitos);
    const feitoHoje = estaFeitoHoje(h.id);
    const expandido = habitoExpandidoId === h.id && !modoExcluir;

    return (
      <View key={h.id} style={styles.habitoWrapper}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => { if (!modoExcluir) setHabitoExpandidoId(expandido ? null : h.id); }}
          style={styles.habitoLinha}
        >
          <View style={styles.iconeBox}>
            <Text style={{ fontSize: 18 }}>{h.emoji}</Text>
          </View>
          <View style={{ flex: 1, marginRight: 10 }}>
            <View style={styles.linhaEntre}>
              <Text style={[styles.habitoNome, feitoHoje && styles.habitoFeitoTexto]}>{h.nome}</Text>
              <Text style={[styles.habitoPct, { color: h.cor }]}>{pct}%</Text>
            </View>
            <View style={styles.habitoBarraFundo}>
              <View style={[styles.habitoBarraFill, { width: `${pct}%`, backgroundColor: h.cor }]} />
            </View>
            <Text style={styles.habitoSub}>
              {diasFeitos}/{metaSegura} dias • {h.horario || '08:00'} {h.lembrete ? '🔔' : ''}
            </Text>
          </View>

          {modoExcluir ? (
            <TouchableOpacity onPress={() => removerHabito(h.id)} style={styles.btnExcluirVisivel}>
              <Text style={styles.btnExcluirVisivelTexto}>Excluir</Text>
            </TouchableOpacity>
          ) : h.tipo === 'solo' ? (
            <TouchableOpacity
              onPress={() => marcarRapido(h)}
              style={[styles.circuloCheck, feitoHoje && { backgroundColor: h.cor, borderColor: h.cor }]}
            >
              {feitoHoje && <Text style={styles.checkMarca}>✓</Text>}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => abrirCheckinPara(h.id)} style={styles.btnMiniFoto}>
              <Text style={[styles.btnMiniFotoTexto, { color: h.cor }]}>Foto</Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        {expandido && (
          <View style={styles.opcoesWrapper}>
            <Text style={styles.detalheMetaTexto}>
              Início: {formatarDataBR(h.data_inicio)} • {faltam === 0 ? 'Meta concluída! 🎉' : `Faltam ${faltam} dias para 100%`}
            </Text>
            <View style={styles.opcoesAbertas}>
              <TouchableOpacity style={styles.opcaoBtn} onPress={() => { setHabitoExpandidoId(null); abrirCheckinPara(h.id); }}>
                <Text style={[styles.opcaoBtnTexto, { color: corTema }]}>Foto</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.opcaoBtn} onPress={() => abrirEditarHabito(h)}>
                <Text style={styles.opcaoBtnTexto}>✏️ Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.opcaoBtn} onPress={() => zerarUmHabito(h)}>
                <Text style={styles.opcaoBtnTexto}>↺ Zerar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.opcaoBtn} onPress={() => removerHabito(h.id)}>
                <Text style={[styles.opcaoBtnTexto, { color: '#dc2626' }]}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderCardCultivoBambu = () => (
    <TouchableOpacity activeOpacity={0.85} onPress={() => setOpcoesBambuAbertas(!opcoesBambuAbertas)} style={styles.bambuCard}>
      <View style={styles.bambuCardLinha}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={styles.bambuTag}>{nomeEstagioBambu(diasCrescimentoBambu)} • Nível {diasCrescimentoBambu}</Text>
          <Text style={styles.bambuTitulo}>
            {bambuCresceuHoje ? 'Seu bambu cresceu hoje!' : `Faltam ${Math.max(0, metaBambuDia - feitosHojeTotal)} para crescer hoje`}
          </Text>
          <View style={styles.bolinhasDiaLinha}>
            {Array.from({ length: metaBambuDia }).map((_, i) => (
              <View key={i} style={[styles.bolinhaDia, i < feitosHojeTotal && { backgroundColor: '#059669' }]} />
            ))}
            <Text style={styles.bambuContadorTexto}>{feitosHojeTotal}/{metaBambuDia} hábitos hoje</Text>
          </View>
        </View>
        {renderBambuCultivo(diasCrescimentoBambu)}
      </View>

      {opcoesBambuAbertas && (
        <View style={styles.bambuOpcoes}>
          <Text style={styles.subtitulo}>Meta diária para o bambu crescer:</Text>
          <View style={{ flexDirection: 'row', marginTop: 8 }}>
            {[2, 3].map((qtd) => (
              <TouchableOpacity
                key={qtd}
                onPress={() => atualizarMetaBambu(qtd)}
                style={[styles.pill, { marginBottom: 0 }, metaBambuDia === qtd && { backgroundColor: '#059669', borderColor: '#059669' }]}
              >
                <Text style={[styles.pillTexto, metaBambuDia === qtd && { color: '#fff' }]}>{qtd} hábitos/dia</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );

  // ================= TELA INICIAL =================
  if (!sessao && telaExtra !== 'pro') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#f7f6f2" />
        {renderRamoBambu({ top: 14, left: 16 }, false)}
        {renderRamoBambu({ top: 14, right: 16 }, true)}

        <ScrollView contentContainerStyle={styles.welcomeContainer}>
          <View style={styles.logoCard}>
            <Image source={require('./logo.png')} style={styles.logoPrincipal} resizeMode="contain" />
          </View>
          <Text style={styles.welcomeSub}>{SLOGAN_APP}</Text>

          {convitePendente && (
            <View style={styles.conviteBanner}>
              <Text style={styles.conviteBannerTexto}>🎟️ Convite detectado: {convitePendente}</Text>
            </View>
          )}

          <View style={{ width: '100%', maxWidth: 360, marginTop: 20 }}>
            <View style={styles.segmentoBox}>
              <TouchableOpacity onPress={() => setModoAuth('cadastro')} style={[styles.segmentoBtn, modoAuth === 'cadastro' && styles.segmentoAtivo]}>
                <Text style={[styles.segmentoTexto, modoAuth === 'cadastro' && styles.segmentoTextoAtivo]}>Criar conta</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setModoAuth('login')} style={[styles.segmentoBtn, modoAuth === 'login' && styles.segmentoAtivo]}>
                <Text style={[styles.segmentoTexto, modoAuth === 'login' && styles.segmentoTextoAtivo]}>Já tenho conta</Text>
              </TouchableOpacity>
            </View>

            {modoAuth === 'cadastro' && (
              <View>
                <Text style={styles.label}>Seu nome</Text>
                <TextInput style={styles.input} placeholder="Ex: Ana" placeholderTextColor="#a1a1aa" value={nomeInput} onChangeText={setNomeInput} />
              </View>
            )}

            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="seu@email.com"
              placeholderTextColor="#a1a1aa"
              keyboardType="email-address"
              autoCapitalize="none"
              value={emailInput}
              onChangeText={setEmailInput}
            />

            <Text style={styles.label}>Senha (mínimo 6 dígitos)</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••"
              placeholderTextColor="#a1a1aa"
              secureTextEntry
              value={senhaInput}
              onChangeText={setSenhaInput}
            />

            <TouchableOpacity style={[styles.btnPrimario, { backgroundColor: corTema }]} onPress={autenticar} disabled={carregando}>
              {carregando ? <ActivityIndicator color="#fff" /> : (
                <Text style={styles.btnPrimarioTexto}>{modoAuth === 'cadastro' ? 'Começar agora' : 'Entrar'}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.linkDiscreto} onPress={() => abrirTelaPro(`Conheça o ${NOME_APP} Pro.`)}>
              <Text style={styles.linkDiscretoTexto}>Ver {NOME_APP} Pro (acima de 10 hábitos e 10 pessoas)</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ================= MODAIS =================
  if (telaExtra) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#f7f6f2" />
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => { setTelaExtra(null); setEditandoHabitoId(null); }} style={{ width: 64 }}>
            <Text style={styles.btnVoltarTexto}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitulo}>
            {telaExtra === 'checkin' && 'Registrar foto'}
            {telaExtra === 'novoHabito' && (editandoHabitoId ? 'Editar meta' : 'Nova meta')}
            {telaExtra === 'novoGrupo' && 'Novo grupo'}
            {telaExtra === 'entrarGrupo' && 'Entrar com código'}
            {telaExtra === 'pro' && `${NOME_APP} Pro`}
            {telaExtra === 'ajustes' && 'Seu Perfil'}
          </Text>
          <View style={{ width: 64 }} />
        </View>

        <ScrollView style={styles.conteudo} contentContainerStyle={{ paddingBottom: 40 }}>
          {telaExtra === 'ajustes' && (
            <View>
              <View style={{ alignItems: 'center', marginTop: 8, marginBottom: 8 }}>
                {minhaFotoUri ? (
                  <Image source={{ uri: minhaFotoUri }} style={styles.perfilFotoGrande} />
                ) : (
                  <View style={[styles.perfilFotoGrande, { backgroundColor: corTema, alignItems: 'center', justifyContent: 'center' }]}>
                    <Text style={{ color: '#fff', fontSize: 28, fontWeight: '800' }}>{minhasIniciais}</Text>
                  </View>
                )}
                <View style={{ flexDirection: 'row', marginTop: 12 }}>
                  <TouchableOpacity style={[styles.pill, { marginBottom: 0 }]} onPress={() => selecionarImagem(setMinhaFotoUri)}>
                    <Text style={styles.pillTexto}>{minhaFotoUri ? 'Trocar foto' : '📷 Adicionar foto de perfil'}</Text>
                  </TouchableOpacity>
                  {minhaFotoUri && (
                    <TouchableOpacity style={[styles.pill, { marginBottom: 0, borderColor: '#fecaca' }]} onPress={() => setMinhaFotoUri(null)}>
                      <Text style={[styles.pillTexto, { color: '#dc2626' }]}>Remover</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              <Text style={styles.label}>Seu nome no {NOME_APP}</Text>
              <TextInput style={styles.input} placeholder="Seu nome" placeholderTextColor="#a1a1aa" value={nomeInput} onChangeText={setNomeInput} />
              <TouchableOpacity style={[styles.btnPrimario, { backgroundColor: corTema }]} onPress={salvarPerfil} disabled={carregando}>
                {carregando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnPrimarioTexto}>Salvar perfil</Text>}
              </TouchableOpacity>

              <View style={styles.divisor} />
              <Text style={styles.label}>Iniciar hábitos do 0</Text>
              <TouchableOpacity style={styles.btnSecundarioAjuste} onPress={zerarTodoProgresso}>
                <Text style={styles.btnSecundarioAjusteTexto}>↺ Zerar progresso (manter hábitos atuais)</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnSecundarioAjuste, { borderColor: '#fecaca' }]} onPress={comecarTudoVazio}>
                <Text style={[styles.btnSecundarioAjusteTexto, { color: '#dc2626' }]}>🗑️ Apagar tudo e começar vazio</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnSecundarioAjuste, { marginTop: 8 }]} onPress={sairDaConta}>
                <Text style={styles.btnSecundarioAjusteTexto}>Sair da conta</Text>
              </TouchableOpacity>
            </View>
          )}

          {telaExtra === 'pro' && (
            <View>
              {!!motivoPro && (
                <View style={styles.avisoProBox}>
                  <Text style={styles.avisoProTexto}>{motivoPro}</Text>
                </View>
              )}
              <View style={styles.card}>
                <Text style={styles.proBadgeTitulo}>Plano Grátis</Text>
                <Text style={styles.proDesc}>• Até {LIMITE_GRATIS_HABITOS} hábitos ({habitos.length}/{LIMITE_GRATIS_HABITOS} em uso)</Text>
                <Text style={styles.proDesc}>• Até {LIMITE_GRATIS_GRUPO} pessoas por grupo</Text>
                <Text style={styles.proDesc}>• Cultivo do bambu, fotos e calendário</Text>
              </View>

              <View style={[styles.card, { borderColor: '#18181b', borderWidth: 1.5 }]}>
                <Text style={styles.proBadgeTitulo}>🐼 {NOME_APP} Pro — Ilimitado</Text>
                <Text style={styles.proPreco}>R$ 14,90 / mês</Text>
                <Text style={styles.proDesc}>✓ Hábitos ilimitados (+ de 10)</Text>
                <Text style={styles.proDesc}>✓ Pessoas ilimitadas por grupo (+ de 10)</Text>
                <Text style={styles.proDesc}>✓ Selo Pro exclusivo</Text>
                {ehPro ? (
                  <View style={styles.proAtivoBadge}>
                    <Text style={styles.proAtivoTexto}>✓ Seu Plano Pro está ativo</Text>
                  </View>
                ) : (
                  <TouchableOpacity style={[styles.btnPrimario, { backgroundColor: '#18181b' }]} onPress={abrirAssinaturaPro}>
                    <Text style={styles.btnPrimarioTexto}>Assinar Bambu Pro</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {telaExtra === 'checkin' && habitoEmCheckin && (
            <View>
              <Text style={styles.label}>Meta</Text>
              <View style={styles.listaWrap}>
                {habitos.map((h) => {
                  const ativo = habitoSelecionadoId === h.id;
                  return (
                    <TouchableOpacity
                      key={h.id}
                      onPress={() => setHabitoSelecionadoId(h.id)}
                      style={[styles.pill, ativo && { backgroundColor: h.cor, borderColor: h.cor }]}
                    >
                      <Text style={[styles.pillTexto, ativo && { color: '#ffffff' }]}>{h.emoji} {h.nome}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <Text style={styles.hintTexto}>
                {habitoEmCheckin.tipo === 'solo' ? 'Solo: salvo apenas no seu Diário.' : `Grupo: publicado em "${grupoAtivo?.nome || 'Grupo'}".`}
              </Text>
              <Text style={styles.label}>Foto</Text>
              <TouchableOpacity style={styles.areaFoto} onPress={() => selecionarImagem(setFotoUri)}>
                {fotoUri ? <Image source={{ uri: fotoUri }} style={styles.previewFoto} /> : (
                  <Text style={[styles.areaFotoTexto, { color: corTema }]}>Toque para escolher ou tirar foto</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.linkDiscreto} onPress={() => setFotoUri('https://picsum.photos/seed/' + Date.now() + '/600/400')}>
                <Text style={styles.linkDiscretoTexto}>Usar foto de exemplo</Text>
              </TouchableOpacity>
              <Text style={styles.label}>Nota (opcional)</Text>
              <TextInput style={styles.input} placeholder="Legenda curta..." placeholderTextColor="#a1a1aa" value={legenda} onChangeText={setLegenda} />
              <TouchableOpacity style={[styles.btnPrimario, { backgroundColor: corTema }]} onPress={publicarCheckin} disabled={carregando}>
                {carregando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnPrimarioTexto}>Salvar foto</Text>}
              </TouchableOpacity>
            </View>
          )}

          {telaExtra === 'novoHabito' && (
            <View>
              {!editandoHabitoId && <Text style={styles.hintTexto}>Uso: {habitos.length}/{ehPro ? '∞' : LIMITE_GRATIS_HABITOS} hábitos</Text>}
              <Text style={styles.label}>Tipo</Text>
              <View style={styles.segmentoBox}>
                <TouchableOpacity onPress={() => setNovoTipo('solo')} style={[styles.segmentoBtn, novoTipo === 'solo' && styles.segmentoAtivo]}>
                  <Text style={[styles.segmentoTexto, novoTipo === 'solo' && styles.segmentoTextoAtivo]}>Solo</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setNovoTipo('grupo')} style={[styles.segmentoBtn, novoTipo === 'grupo' && styles.segmentoAtivo]}>
                  <Text style={[styles.segmentoTexto, novoTipo === 'grupo' && styles.segmentoTextoAtivo]}>Em grupo</Text>
                </TouchableOpacity>
              </View>

              {!editandoHabitoId && (
                <View>
                  <Text style={styles.label}>Sugestões rápidas</Text>
                  <View style={styles.listaWrap}>
                    {SUGESTOES_RAPIDAS.map((sug) => (
                      <TouchableOpacity key={sug.nome} onPress={() => adicionarSugestao(sug)} style={styles.pill}>
                        <Text style={styles.pillTexto}>+ {sug.emoji} {sug.nome}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View style={styles.divisor} />
                </View>
              )}

              <Text style={styles.label}>Nome da meta</Text>
              <TextInput style={styles.input} placeholder="Ex: Meditar, Inglês..." placeholderTextColor="#a1a1aa" value={novoNome} onChangeText={setNovoNome} />

              <Text style={styles.label}>Data de início</Text>
              <View style={styles.listaWrap}>
                <TouchableOpacity onPress={() => setNovaDataInicioBR(formatarDataBR(hojeISO))} style={[styles.pill, novaDataInicioBR === formatarDataBR(hojeISO) && { backgroundColor: corTema, borderColor: corTema }]}>
                  <Text style={[styles.pillTexto, novaDataInicioBR === formatarDataBR(hojeISO) && { color: '#fff' }]}>Hoje</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setNovaDataInicioBR(formatarDataBR(amanhaISO))} style={[styles.pill, novaDataInicioBR === formatarDataBR(amanhaISO) && { backgroundColor: corTema, borderColor: corTema }]}>
                  <Text style={[styles.pillTexto, novaDataInicioBR === formatarDataBR(amanhaISO) && { color: '#fff' }]}>Amanhã</Text>
                </TouchableOpacity>
              </View>
              <TextInput style={styles.input} placeholder="DD/MM/AAAA" placeholderTextColor="#a1a1aa" value={novaDataInicioBR} onChangeText={setNovaDataInicioBR} />

              <Text style={styles.label}>Horário e Lembrete</Text>
              <View style={styles.listaWrap}>
                {HORARIOS_RAPIDOS.map((hr) => (
                  <TouchableOpacity key={hr} onPress={() => setNovoHorario(hr)} style={[styles.pill, novoHorario === hr && { backgroundColor: corTema, borderColor: corTema }]}>
                    <Text style={[styles.pillTexto, novoHorario === hr && { color: '#fff' }]}>{hr}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Ex: 08:30" placeholderTextColor="#a1a1aa" value={novoHorario} onChangeText={setNovoHorario} />
                <TouchableOpacity onPress={() => setNovoLembrete(!novoLembrete)} style={[styles.btnLembrete, novoLembrete && { backgroundColor: '#ecfdf5', borderColor: '#059669' }]}>
                  <Text style={{ color: novoLembrete ? '#059669' : '#71717a', fontWeight: '700', fontSize: 12 }}>
                    {novoLembrete ? '🔔 Lembrete ON' : '🔕 Lembrete OFF'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Meta de dias</Text>
              <View style={styles.listaWrap}>
                {METAS_DIAS.map((d) => {
                  const ativo = novaMetaDias === d && !novaMetaCustom;
                  return (
                    <TouchableOpacity key={d} onPress={() => { setNovaMetaDias(d); setNovaMetaCustom(''); }} style={[styles.pill, ativo && { backgroundColor: corTema, borderColor: corTema }]}>
                      <Text style={[styles.pillTexto, ativo && { color: '#ffffff' }]}>{d}d</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TextInput style={[styles.input, { marginTop: 4 }]} placeholder="Ou digite os dias (ex: 45, 100)" placeholderTextColor="#a1a1aa" keyboardType="numeric" value={novaMetaCustom} onChangeText={setNovaMetaCustom} />

              <Text style={styles.label}>Ícone</Text>
              <View style={styles.listaWrap}>
                {EMOJIS.map((em) => (
                  <TouchableOpacity key={em} onPress={() => setNovoEmoji(em)} style={[styles.emojiPill, novoEmoji === em && { borderColor: corTema, borderWidth: 1.5 }]}>
                    <Text style={{ fontSize: 19 }}>{em}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Cor</Text>
              <View style={styles.coresLinha}>
                {CORES_HABITO.map((c) => (
                  <TouchableOpacity key={c} onPress={() => setNovaCor(c)} style={[styles.bolinhaCor, { backgroundColor: c }, novaCor === c && styles.bolinhaSelecionada]} />
                ))}
              </View>

              <TouchableOpacity style={[styles.btnPrimario, { backgroundColor: corTema }]} onPress={salvarHabito} disabled={carregando}>
                {carregando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnPrimarioTexto}>{editandoHabitoId ? 'Salvar alterações' : 'Criar meta'}</Text>}
              </TouchableOpacity>
            </View>
          )}

          {telaExtra === 'novoGrupo' && (
            <View>
              <Text style={styles.label}>Nome do grupo</Text>
              <TextInput style={styles.input} placeholder="Ex: Projeto 100 Dias" placeholderTextColor="#a1a1aa" value={novoGrupoNome} onChangeText={setNovoGrupoNome} />
              <Text style={styles.label}>Duração (dias)</Text>
              <View style={styles.listaWrap}>
                {METAS_DIAS.map((d) => {
                  const ativo = novoGrupoMeta === d && !novoGrupoMetaCustom;
                  return (
                    <TouchableOpacity key={d} onPress={() => { setNovoGrupoMeta(d); setNovoGrupoMetaCustom(''); }} style={[styles.pill, ativo && { backgroundColor: corTema, borderColor: corTema }]}>
                      <Text style={[styles.pillTexto, ativo && { color: '#ffffff' }]}>{d}d</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <TextInput style={[styles.input, { marginTop: 4 }]} placeholder="Ou digite os dias (ex: 120)" placeholderTextColor="#a1a1aa" keyboardType="numeric" value={novoGrupoMetaCustom} onChangeText={setNovoGrupoMetaCustom} />
              <TouchableOpacity style={[styles.btnPrimario, { backgroundColor: corTema }]} onPress={criarNovoGrupo} disabled={carregando}>
                {carregando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnPrimarioTexto}>Criar grupo</Text>}
              </TouchableOpacity>
            </View>
          )}

          {telaExtra === 'entrarGrupo' && (
            <View>
              <Text style={styles.label}>Código do grupo</Text>
              <TextInput style={styles.input} placeholder="Ex: FOCO-123" placeholderTextColor="#a1a1aa" value={codigoEntrada} onChangeText={setCodigoEntrada} autoCapitalize="characters" />
              <TouchableOpacity style={[styles.btnPrimario, { backgroundColor: corTema }]} onPress={entrarPorCodigo} disabled={carregando}>
                {carregando ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnPrimarioTexto}>Entrar</Text>}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f7f6f2" />
      {renderRamoBambu({ bottom: 62, left: 6 }, false)}
      {renderRamoBambu({ bottom: 62, right: 6 }, true)}

      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Image source={require('./logo.png')} style={styles.logoMini} resizeMode="contain" />
          <Text style={styles.logo}>{NOME_APP}</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => carregarTudo()} style={styles.btnIconeTopo}>
            {carregando ? <ActivityIndicator size="small" color={corTema} /> : <Text style={{ fontSize: 13 }}>↻</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => abrirTelaPro('')} style={[styles.badgeProTopo, ehPro && { backgroundColor: '#18181b' }]}>
            <Text style={[styles.badgeProTexto, ehPro && { color: '#fbbf24' }]}>{ehPro ? 'PRO ✦' : 'Grátis'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setTelaExtra('ajustes')} style={styles.btnIconeTopo}>
            {minhaFotoUri ? (
              <Image source={{ uri: minhaFotoUri }} style={{ width: 30, height: 30, borderRadius: 15 }} />
            ) : (
              <Text style={{ fontSize: 13 }}>⚙️</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setMostrarCores(!mostrarCores)} style={styles.btnIconeTopo}>
            <View style={[styles.dotCorTopo, { backgroundColor: corTema }]} />
          </TouchableOpacity>
        </View>
      </View>

      {mostrarCores && (
        <View style={styles.barraCores}>
          <Text style={styles.subtitulo}>Destaque</Text>
          <View style={styles.coresLinha}>
            {TEMAS.map((t) => (
              <TouchableOpacity key={t} onPress={() => trocarCorTema(t)} style={[styles.bolinhaPequena, { backgroundColor: t }, corTema === t && styles.bolinhaSelecionada]} />
            ))}
          </View>
        </View>
      )}

      <ScrollView style={styles.conteudo} contentContainerStyle={{ paddingBottom: 32 }}>
        {aba === 'solo' && (
          <View>
            {renderCardCultivoBambu()}

            <View style={styles.comandosLinha}>
              <TouchableOpacity onPress={() => setSubSolo('metas')} style={[styles.comandoBtn, subSolo === 'metas' && { backgroundColor: corTema }]}>
                <Text style={[styles.comandoTexto, subSolo === 'metas' && { color: '#fff' }]}>Metas</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setSubSolo('diario')} style={[styles.comandoBtn, subSolo === 'diario' && { backgroundColor: corTema }]}>
                <Text style={[styles.comandoTexto, subSolo === 'diario' && { color: '#fff' }]}>Diário ({diarioSolo.length})</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => abrirCheckinPara(habitosSolo[0]?.id || habitos[0]?.id)} style={styles.comandoBtn}>
                <Text style={styles.comandoTexto}>+ Foto</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => abrirNovoHabito('solo')} style={styles.comandoBtn}>
                <Text style={styles.comandoTexto}>+ Nova</Text>
              </TouchableOpacity>
            </View>

            {subSolo === 'metas' ? (
              <View>
                {habitosSolo.length > 0 && (
                  <View style={styles.barraGerenciar}>
                    <Text style={styles.subtitulo}>{habitosSolo.length} metas</Text>
                    <TouchableOpacity onPress={() => setModoExcluir(!modoExcluir)}>
                      <Text style={[styles.linkExcluirTopo, modoExcluir && { color: '#18181b' }]}>
                        {modoExcluir ? 'Concluir edição' : 'Excluir hábitos'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                {habitosSolo.length === 0 ? (
                  <View style={styles.card}><Text style={styles.subtitulo}>Nenhuma meta solo ainda. Toque em "+ Nova".</Text></View>
                ) : (
                  habitosSolo.map(renderHabitoLinha)
                )}
              </View>
            ) : diarioSolo.length === 0 ? (
              <View style={styles.card}><Text style={styles.subtitulo}>Sem fotos solo ainda. Toque em "+ Foto".</Text></View>
            ) : (
              diarioSolo.map((post) => renderFotoCard(post, false))
            )}
          </View>
        )}

        {aba === 'grupos' && (
          <View>
            <TouchableOpacity
              onPress={() => { setOpcoesGrupoAbertas(!opcoesGrupoAbertas); setConfirmandoExcluirGrupo(false); }}
              style={styles.seletorGrupoBtn}
            >
              <View>
                <Text style={styles.habitoNome}>{grupoAtivo ? grupoAtivo.nome : 'Nenhum grupo ainda'}</Text>
                <Text style={styles.habitoSub}>
                  {grupoAtivo
                    ? `${ehPro ? `${grupoAtivo.membros} pessoas (Pro)` : `${grupoAtivo.membros}/${LIMITE_GRATIS_GRUPO} pessoas`} • ${grupoAtivo.codigo}`
                    : 'Toque aqui para criar ou entrar com código'}
                </Text>
              </View>
              <Text style={[styles.setaGrupo, { color: corTema }]}>{opcoesGrupoAbertas ? '▴' : '▾'}</Text>
            </TouchableOpacity>

            {(opcoesGrupoAbertas || !grupoAtivo) && (
              <View style={styles.card}>
                <View style={styles.comandosLinha}>
                  {grupoAtivo && (
                    <TouchableOpacity style={[styles.comandoBtn, { backgroundColor: corTema }]} onPress={copiarLinkConvite}>
                      <Text style={[styles.comandoTexto, { color: '#fff' }]}>Convidar</Text>
                    </TouchableOpacity>
                  )}
                  {grupoAtivo && (
                    <TouchableOpacity style={styles.comandoBtn} onPress={enviarWhatsApp}>
                      <Text style={styles.comandoTexto}>WhatsApp</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity style={styles.comandoBtn} onPress={() => { setOpcoesGrupoAbertas(false); setTelaExtra('novoGrupo'); }}>
                    <Text style={styles.comandoTexto}>+ Grupo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.comandoBtn} onPress={() => { setOpcoesGrupoAbertas(false); setTelaExtra('entrarGrupo'); }}>
                    <Text style={styles.comandoTexto}>Código</Text>
                  </TouchableOpacity>
                </View>

                {grupos.map((g) => (
                  <TouchableOpacity
                    key={g.id}
                    onPress={() => { setOpcoesGrupoAbertas(false); setConfirmandoExcluirGrupo(false); carregarTudo(sessao, g.id); }}
                    style={styles.trocarGrupoItem}
                  >
                    <Text style={[styles.habitoNome, g.id === grupoAtivo?.id && { color: corTema }]}>{g.nome}</Text>
                    <Text style={styles.subtitulo}>{g.membros}/{ehPro ? '∞' : LIMITE_GRATIS_GRUPO}</Text>
                  </TouchableOpacity>
                ))}

                {grupoAtivo && !confirmandoExcluirGrupo && (
                  <TouchableOpacity
                    onPress={() => setConfirmandoExcluirGrupo(true)}
                    style={[styles.trocarGrupoItem, { justifyContent: 'center', marginTop: 4 }]}
                  >
                    <Text style={{ color: '#dc2626', fontSize: 13, fontWeight: '700' }}>
                      {grupoAtivo.criado_por === uid ? '🗑️ Excluir este grupo' : '🚪 Sair deste grupo'}
                    </Text>
                  </TouchableOpacity>
                )}

                {grupoAtivo && confirmandoExcluirGrupo && (
                  <View style={styles.confirmBoxGrupo}>
                    <Text style={styles.confirmTextoGrupo}>
                      {grupoAtivo.criado_por === uid
                        ? `Excluir "${grupoAtivo.nome}" para todos?`
                        : `Sair do grupo "${grupoAtivo.nome}"?`}
                    </Text>
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                      <TouchableOpacity
                        onPress={() => setConfirmandoExcluirGrupo(false)}
                        style={[styles.comandoBtn, { marginRight: 8 }]}
                      >
                        <Text style={styles.comandoTexto}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={executarSaidaOuExclusao}
                        style={[styles.comandoBtn, { backgroundColor: '#dc2626', marginRight: 0 }]}
                      >
                        <Text style={[styles.comandoTexto, { color: '#fff' }]}>
                          {grupoAtivo.criado_por === uid ? 'Sim, excluir' : 'Sim, sair'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </View>
            )}

            {grupoAtivo && (
              <View>
                <View style={styles.comandosLinha}>
                  {['metas', 'feed', 'ranking'].map((item) => (
                    <TouchableOpacity
                      key={item}
                      onPress={() => setSubGrupo(item)}
                      style={[styles.comandoBtn, subGrupo === item && { backgroundColor: corTema }]}
                    >
                      <Text style={[styles.comandoTexto, subGrupo === item && { color: '#fff' }]}>
                        {item === 'metas' ? 'Metas' : item === 'feed' ? 'Feed' : 'Ranking'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity onPress={() => abrirNovoHabito('grupo')} style={styles.comandoBtn}>
                    <Text style={styles.comandoTexto}>+ Nova</Text>
                  </TouchableOpacity>
                </View>

                {subGrupo === 'metas' && (
                  <View>
                    {habitosGrupo.length > 0 && (
                      <View style={styles.barraGerenciar}>
                        <Text style={styles.subtitulo}>{habitosGrupo.length} metas em grupo</Text>
                        <TouchableOpacity onPress={() => setModoExcluir(!modoExcluir)}>
                          <Text style={[styles.linkExcluirTopo, modoExcluir && { color: '#18181b' }]}>
                            {modoExcluir ? 'Concluir edição' : 'Excluir hábitos'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    {habitosGrupo.length === 0 ? (
                      <View style={styles.card}><Text style={styles.subtitulo}>Nenhuma meta em grupo. Toque em "+ Nova".</Text></View>
                    ) : (
                      habitosGrupo.map(renderHabitoLinha)
                    )}
                  </View>
                )}

                {subGrupo === 'feed' && (
                  <View>
                    <TouchableOpacity
                      style={[styles.btnPrimario, { backgroundColor: corTema, marginTop: 0, marginBottom: 14, padding: 13 }]}
                      onPress={() => abrirCheckinPara(habitosGrupo[0]?.id || habitos[0]?.id)}
                    >
                      <Text style={styles.btnPrimarioTexto}>+ Postar foto no grupo</Text>
                    </TouchableOpacity>
                    {postsGrupo.length === 0 ? (
                      <View style={styles.card}><Text style={styles.subtitulo}>Sem fotos no feed ainda.</Text></View>
                    ) : (
                      postsGrupo.map((post) => renderFotoCard(post, true))
                    )}
                  </View>
                )}

                {subGrupo === 'ranking' && (
                  <View style={styles.card}>
                    {ranking.length === 0 ? (
                      <Text style={styles.subtitulo}>Sem membros no ranking ainda.</Text>
                    ) : (
                      ranking.map((p, idx) => {
                        const ehMeu = p.user_id === uid;
                        return (
                          <View key={p.id} style={[styles.rankingRow, idx === ranking.length - 1 && { borderBottomWidth: 0 }]}>
                            <Text style={styles.rankingPos}>{idx + 1}º</Text>
                            {renderAvatar(ehMeu, p.profiles?.nome, p.profiles?.foto_url, corTema)}
                            <View style={{ flex: 1 }}>
                              <Text style={styles.habitoNome}>{ehMeu ? meuNome : p.profiles?.nome || 'Amigo'}</Text>
                              <Text style={styles.subtitulo}>{p.streak} dias seguidos</Text>
                            </View>
                            <Text style={[styles.rankingPts, { color: corTema }]}>{p.pontos} pts</Text>
                          </View>
                        );
                      })
                    )}
                  </View>
                )}
              </View>
            )}
          </View>
        )}

        {aba === 'calendario' && (
          <View>
            <TouchableOpacity onPress={() => setMostrarFiltroCal(!mostrarFiltroCal)} style={styles.comandoFiltroBtn}>
              <Text style={styles.comandoTexto}>
                Filtrar: {filtroCalHabitoId === 'todos' ? 'Todas' : habitos.find((h) => h.id === filtroCalHabitoId)?.nome}{' '}
                {mostrarFiltroCal ? '▴' : '▾'}
              </Text>
            </TouchableOpacity>

            {mostrarFiltroCal && (
              <View style={[styles.listaWrap, { marginBottom: 10 }]}>
                <TouchableOpacity onPress={() => { setFiltroCalHabitoId('todos'); setMostrarFiltroCal(false); }} style={[styles.pill, filtroCalHabitoId === 'todos' && { backgroundColor: corTema, borderColor: corTema }]}>
                  <Text style={[styles.pillTexto, filtroCalHabitoId === 'todos' && { color: '#fff' }]}>Todas</Text>
                </TouchableOpacity>
                {habitos.map((h) => (
                  <TouchableOpacity key={h.id} onPress={() => { setFiltroCalHabitoId(h.id); setMostrarFiltroCal(false); }} style={[styles.pill, filtroCalHabitoId === h.id && { backgroundColor: h.cor, borderColor: h.cor }]}>
                    <Text style={[styles.pillTexto, filtroCalHabitoId === h.id && { color: '#fff' }]}>{h.emoji} {h.nome}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={{ flexDirection: telaLarga ? 'row' : 'column' }}>
              <View style={[styles.card, telaLarga && { flex: 1.3, marginRight: 12 }]}>
                <View style={styles.calHeader}>
                  <TouchableOpacity style={styles.calSeta} onPress={() => mudarMes(-1)}>
                    <Text style={styles.calSetaTexto}>‹</Text>
                  </TouchableOpacity>
                  <Text style={styles.calMesTitulo}>{MESES[mesCal]} {anoCal}</Text>
                  <TouchableOpacity style={styles.calSeta} onPress={() => mudarMes(1)}>
                    <Text style={styles.calSetaTexto}>›</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.calLinha}>
                  {DIAS_SEMANA.map((ds, idx) => (
                    <View key={idx} style={styles.calCelula}>
                      <Text style={styles.calDiaSemana}>{ds}</Text>
                    </View>
                  ))}
                </View>

                {semanasCalendario.map((semana, sIdx) => (
                  <View key={sIdx} style={styles.calLinha}>
                    {semana.map((diaNum, dIdx) => {
                      if (!diaNum) return <View key={dIdx} style={styles.calCelula} />;
                      const dataISO = `${anoCal}-${String(mesCal + 1).padStart(2, '0')}-${String(diaNum).padStart(2, '0')}`;
                      const regs = registrosCalFiltrados.filter((r) => r.data_iso === dataISO);
                      const feito = regs.length > 0;
                      const temFoto = regs.some((r) => !!r.foto_url);
                      const ehHoje = dataISO === hojeISO;
                      const selecionado = dataISO === diaSelecionadoISO;

                      return (
                        <TouchableOpacity key={dIdx} style={styles.calCelula} onPress={() => setDiaSelecionadoISO(dataISO)}>
                          <View
                            style={[
                              styles.calBolinha,
                              feito && { backgroundColor: regs[0].habits?.cor || corTema },
                              ehHoje && !feito && { borderWidth: 1, borderColor: corTema },
                              selecionado && styles.calSelecionado,
                            ]}
                          >
                            <Text style={[styles.calDiaNum, feito && { color: '#fff', fontWeight: '700' }]}>{diaNum}</Text>
                          </View>
                          {temFoto && <View style={[styles.pontoFoto, { backgroundColor: corTema }]} />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </View>

              <View style={[styles.card, telaLarga && { flex: 1 }]}>
                <Text style={styles.secaoLabel}>Progresso em {MESES[mesCal]}</Text>
                <View style={styles.statsLinha}>
                  <View style={styles.statBox}>
                    <Text style={[styles.statNum, { color: corTema }]}>{diasAtivosNoMes}</Text>
                    <Text style={styles.statLabel}>dias ativos</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statNum}>{pctMes}%</Text>
                    <Text style={styles.statLabel}>do mês</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statNum}>{fotosNoMes}</Text>
                    <Text style={styles.statLabel}>fotos</Text>
                  </View>
                </View>

                <View style={styles.barraFundo}>
                  <View style={[styles.barraPreenchida, { width: `${pctMes}%`, backgroundColor: corTema }]} />
                </View>

                <Text style={[styles.secaoLabel, { marginTop: 18 }]}>Dia {formatarDataBR(diaSelecionadoISO)}</Text>
                {registrosDoDiaSelecionado.length === 0 ? (
                  <Text style={styles.subtitulo}>Sem registros neste dia.</Text>
                ) : (
                  registrosDoDiaSelecionado.map((reg) => (
                    <View key={reg.id} style={styles.diaItem}>
                      <View style={styles.linhaEntre}>
                        <Text style={styles.habitoNome}>{reg.habits?.emoji} {reg.habits?.nome}</Text>
                        {reg.foto_url && (
                          <TouchableOpacity onPress={() => removerFoto(reg.id)}>
                            <Text style={{ color: '#dc2626', fontSize: 11, fontWeight: '600' }}>Remover foto</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                      <Text style={styles.subtitulo}>{reg.legenda}</Text>
                      {reg.foto_url && <Image source={{ uri: reg.foto_url }} style={styles.calFoto} />}
                    </View>
                  ))
                )}
              </View>
            </View>
          </View>
        )}

        {aba === 'progresso' && (
          <View>
            {renderCardCultivoBambu()}

            <View style={styles.comandosLinha}>
              {['todos', 'solo', 'grupo'].map((f) => (
                <TouchableOpacity
                  key={f}
                  onPress={() => setFiltroProgresso(f)}
                  style={[styles.comandoBtn, filtroProgresso === f && { backgroundColor: corTema }]}
                >
                  <Text style={[styles.comandoTexto, filtroProgresso === f && { color: '#fff' }]}>
                    {f === 'todos' ? 'Tudo' : f === 'solo' ? 'Solo' : 'Grupo'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.card}>
              <View style={styles.statsLinha}>
                <View style={styles.statBox}>
                  <Text style={[styles.statNum, { color: corTema }]}>{meusRegistros.length}</Text>
                  <Text style={styles.statLabel}>check-ins</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>{meusRegistros.filter((r) => !!r.foto_url).length}</Text>
                  <Text style={styles.statLabel}>fotos</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNum}>{habitos.length}/{ehPro ? '∞' : LIMITE_GRATIS_HABITOS}</Text>
                  <Text style={styles.statLabel}>hábitos</Text>
                </View>
              </View>
            </View>

            {habitosProgresso.map((h) => {
              const feitos = contarDiasHabito(h.id);
              const metaSegura = Math.max(1, h.meta_dias || 1);
              const pct = Math.min(100, Math.round((feitos / metaSegura) * 100));
              const faltam = Math.max(0, metaSegura - feitos);
              return (
                <View key={h.id} style={styles.card}>
                  <View style={styles.linhaEntre}>
                    <Text style={styles.habitoNome}>{h.emoji} {h.nome}</Text>
                    <Text style={[styles.habitoNome, { color: h.cor }]}>{pct}%</Text>
                  </View>
                  <View style={styles.barraFundo}>
                    <View style={[styles.barraPreenchida, { width: `${pct}%`, backgroundColor: h.cor }]} />
                  </View>
                  <Text style={[styles.subtitulo, { marginTop: 8 }]}>
                    {feitos} de {metaSegura} dias • {faltam === 0 ? 'Concluído!' : `Faltam ${faltam} dias`} • Início {formatarDataBR(h.data_inicio)}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {[
          { id: 'solo', icon: '👤', label: 'Solo' },
          { id: 'grupos', icon: '👥', label: 'Grupos' },
          { id: 'calendario', icon: '📅', label: 'Calendário' },
          { id: 'progresso', icon: '📊', label: 'Progresso' },
        ].map((t) => {
          const ativa = aba === t.id;
          return (
            <TouchableOpacity key={t.id} style={styles.tabBtn} onPress={() => setAba(t.id)}>
              <Text style={[styles.tabIcon, { opacity: ativa ? 1 : 0.4 }]}>{t.icon}</Text>
              <Text style={[styles.tabTexto, { color: ativa ? corTema : '#a1a1aa' }]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f7f6f2', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  ramoContainer: { position: 'absolute', flexDirection: 'row', alignItems: 'flex-end', opacity: 0.72 },
  cauleDecor: { alignItems: 'center' },
  gomoDecor: { width: 8, height: 22, borderRadius: 2, backgroundColor: '#bbf7d0' },
  noDecor: { width: 12, height: 2.5, borderRadius: 2, backgroundColor: '#4ade80', marginVertical: 1 },
  folhaDecor: { position: 'absolute', width: 18, height: 8, borderTopLeftRadius: 8, borderBottomRightRadius: 8, backgroundColor: '#86efac' },

  bambuCard: { backgroundColor: '#ffffff', borderRadius: 20, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#d1fae5' },
  bambuCardLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bambuTag: { color: '#059669', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  bambuTitulo: { color: '#18181b', fontSize: 15, fontWeight: '700', marginTop: 4 },
  bolinhasDiaLinha: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  bolinhaDia: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#e4e4e7', marginRight: 6 },
  bambuContadorTexto: { color: '#71717a', fontSize: 12, marginLeft: 4 },
  bambuOpcoes: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#eceae4' },

  cultivoIlustracao: { width: 72, height: 82, alignItems: 'center', justifyContent: 'flex-end' },
  gomoCultivo: { width: 8, height: 10, borderRadius: 2, backgroundColor: '#059669' },
  noCultivo: { width: 11, height: 2, borderRadius: 1, backgroundColor: '#065f46', marginVertical: 1 },
  folhaCultivo: { position: 'absolute', top: 0, width: 13, height: 6, borderTopLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: '#4ade80' },
  vasoBorda: { width: 34, height: 4, borderRadius: 2, backgroundColor: '#d6d3d1', marginTop: 1 },
  vasoCorpo: { width: 26, height: 11, borderBottomLeftRadius: 5, borderBottomRightRadius: 5, backgroundColor: '#e7e5e4' },

  welcomeContainer: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  logoCard: { backgroundColor: '#ffffff', padding: 12, borderRadius: 30, borderWidth: 1, borderColor: '#eceae4', marginBottom: 14 },
  logoPrincipal: { width: 140, height: 140, borderRadius: 20 },
  logoMini: { width: 32, height: 32, borderRadius: 8, marginRight: 8, backgroundColor: '#ffffff' },
  welcomeSub: { color: '#52525b', fontSize: 15, fontWeight: '600', textAlign: 'center', marginTop: 4, lineHeight: 22, maxWidth: 280 },
  conviteBanner: { backgroundColor: '#ecfdf5', borderWidth: 1, borderColor: '#059669', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, marginTop: 12 },
  conviteBannerTexto: { color: '#059669', fontSize: 12, fontWeight: '700' },
  perfilFotoGrande: { width: 84, height: 84, borderRadius: 42 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  logo: { color: '#18181b', fontSize: 22, fontWeight: '800', letterSpacing: -0.6 },
  badgeProTopo: { backgroundColor: '#eceae4', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, marginLeft: 8 },
  badgeProTexto: { color: '#52525b', fontSize: 11, fontWeight: '700' },
  btnIconeTopo: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#eceae4', alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  dotCorTopo: { width: 14, height: 14, borderRadius: 7 },
  barraCores: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#eceae4', marginHorizontal: 18, marginBottom: 10, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14 },
  bolinhaPequena: { width: 22, height: 22, borderRadius: 11, marginLeft: 10 },
  conteudo: { flex: 1, paddingHorizontal: 18 },

  avisoProBox: { backgroundColor: '#fef3c7', borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: '#f59e0b' },
  avisoProTexto: { color: '#92400e', fontSize: 13, fontWeight: '600', lineHeight: 19 },
  proBadgeTitulo: { color: '#18181b', fontSize: 17, fontWeight: '700', marginBottom: 8 },
  proPreco: { color: '#18181b', fontSize: 22, fontWeight: '800', marginBottom: 12 },
  proDesc: { color: '#52525b', fontSize: 13, marginBottom: 6 },
  proAtivoBadge: { backgroundColor: '#ecfdf5', padding: 14, borderRadius: 14, alignItems: 'center', marginTop: 14, borderWidth: 1, borderColor: '#059669' },
  proAtivoTexto: { color: '#059669', fontWeight: '700', fontSize: 14 },

  comandosLinha: { flexDirection: 'row', marginBottom: 14 },
  comandoBtn: { flex: 1, backgroundColor: '#eceae4', paddingVertical: 10, borderRadius: 14, alignItems: 'center', marginRight: 6 },
  comandoTexto: { color: '#18181b', fontSize: 12, fontWeight: '600' },
  comandoFiltroBtn: { alignSelf: 'flex-start', backgroundColor: '#eceae4', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 14, marginBottom: 12 },

  barraGerenciar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingHorizontal: 4 },
  linkExcluirTopo: { color: '#dc2626', fontSize: 12, fontWeight: '600' },
  btnExcluirVisivel: { backgroundColor: '#fee2e2', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  btnExcluirVisivelTexto: { color: '#dc2626', fontSize: 12, fontWeight: '700' },

  habitoWrapper: { backgroundColor: '#ffffff', borderRadius: 18, marginBottom: 10, borderWidth: 1, borderColor: '#eceae4', overflow: 'hidden' },
  habitoLinha: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  iconeBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#f7f6f2', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  habitoNome: { color: '#18181b', fontSize: 15, fontWeight: '600' },
  habitoPct: { fontSize: 12, fontWeight: '700' },
  habitoFeitoTexto: { color: '#a1a1aa', textDecorationLine: 'line-through' },
  habitoBarraFundo: { height: 5, backgroundColor: '#eceae4', borderRadius: 3, marginTop: 6, marginBottom: 5, overflow: 'hidden' },
  habitoBarraFill: { height: 5, borderRadius: 3 },
  habitoSub: { color: '#71717a', fontSize: 11 },
  circuloCheck: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.8, borderColor: '#d4d4d8', alignItems: 'center', justifyContent: 'center' },
  checkMarca: { color: '#ffffff', fontSize: 13, fontWeight: 'bold' },
  btnMiniFoto: { backgroundColor: '#f7f6f2', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12 },
  btnMiniFotoTexto: { fontSize: 12, fontWeight: '700' },

  opcoesWrapper: { borderTopWidth: 1, borderTopColor: '#eceae4', backgroundColor: '#faf9f6' },
  detalheMetaTexto: { color: '#71717a', fontSize: 11, textAlign: 'center', paddingTop: 9, paddingHorizontal: 10 },
  opcoesAbertas: { flexDirection: 'row' },
  opcaoBtn: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  opcaoBtnTexto: { color: '#52525b', fontSize: 12, fontWeight: '600' },

  seletorGrupoBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#eceae4', padding: 14, borderRadius: 16, marginBottom: 12 },
  setaGrupo: { fontSize: 18, fontWeight: 'bold' },
  trocarGrupoItem: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderTopWidth: 1, borderTopColor: '#eceae4' },
  confirmBoxGrupo: { borderTopWidth: 1, borderTopColor: '#fecaca', backgroundColor: '#fef2f2', padding: 12, borderRadius: 12, marginTop: 8 },
  confirmTextoGrupo: { color: '#991b1b', fontSize: 13, fontWeight: '600', textAlign: 'center' },

  card: { backgroundColor: '#ffffff', borderRadius: 20, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#eceae4' },
  linhaEntre: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subtitulo: { color: '#71717a', fontSize: 13 },
  postCard: { backgroundColor: '#ffffff', borderRadius: 20, marginBottom: 14, borderWidth: 1, borderColor: '#eceae4', overflow: 'hidden' },
  postTopo: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  avatar: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  avatarTexto: { color: '#ffffff', fontWeight: '700', fontSize: 12 },
  postAutor: { color: '#18181b', fontWeight: '600', fontSize: 14 },
  btnRemoverFoto: { backgroundColor: '#fee2e2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  btnRemoverFotoTexto: { color: '#dc2626', fontSize: 11, fontWeight: '600' },
  postFoto: { width: '100%', height: 220, backgroundColor: '#eceae4' },
  postRodape: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  postLegenda: { color: '#3f3f46', fontSize: 14, lineHeight: 20 },
  btnReacao: { backgroundColor: '#f7f6f2', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, marginLeft: 8 },
  reacaoTexto: { color: '#18181b', fontSize: 12, fontWeight: '600' },

  comentariosBox: { borderTopWidth: 1, borderTopColor: '#eceae4', backgroundColor: '#faf9f6', padding: 14 },
  comentarioItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  comentarioAutor: { color: '#18181b', fontSize: 12, fontWeight: '700' },
  comentarioTexto: { color: '#3f3f46', fontSize: 13 },
  comentarioInputLinha: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  comentarioInput: { flex: 1, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e4e4e7', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, color: '#18181b', marginRight: 8 },
  btnEnviarCom: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12 },
  btnEnviarComTexto: { color: '#ffffff', fontSize: 12, fontWeight: '700' },

  rankingRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eceae4' },
  rankingPos: { color: '#71717a', fontSize: 14, fontWeight: '700', width: 26 },
  rankingPts: { fontSize: 14, fontWeight: '700' },

  calHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  calSeta: { paddingHorizontal: 12, paddingVertical: 4 },
  calSetaTexto: { color: '#71717a', fontSize: 24 },
  calMesTitulo: { color: '#18181b', fontSize: 15, fontWeight: '700' },
  calLinha: { flexDirection: 'row', marginBottom: 6 },
  calCelula: { flex: 1, height: 38, alignItems: 'center', justifyContent: 'center' },
  calDiaSemana: { color: '#a1a1aa', fontSize: 12, fontWeight: '600' },
  calBolinha: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  calSelecionado: { borderWidth: 1.5, borderColor: '#18181b' },
  calDiaNum: { color: '#3f3f46', fontSize: 13 },
  pontoFoto: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
  calFoto: { width: '100%', height: 140, borderRadius: 12, marginTop: 8 },
  diaItem: { paddingTop: 10, marginTop: 10, borderTopWidth: 1, borderTopColor: '#eceae4' },
  secaoLabel: { color: '#71717a', fontSize: 13, fontWeight: '600', marginBottom: 10 },
  statsLinha: { flexDirection: 'row', justifyContent: 'space-around' },
  statBox: { alignItems: 'center' },
  statNum: { color: '#18181b', fontSize: 22, fontWeight: '700' },
  statLabel: { color: '#71717a', fontSize: 11, marginTop: 2 },
  barraFundo: { height: 6, backgroundColor: '#eceae4', borderRadius: 4, marginTop: 12, overflow: 'hidden' },
  barraPreenchida: { height: 6, borderRadius: 4 },

  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14 },
  btnVoltarTexto: { color: '#71717a', fontSize: 15, fontWeight: '600' },
  modalTitulo: { color: '#18181b', fontSize: 17, fontWeight: '700' },
  segmentoBox: { flexDirection: 'row', backgroundColor: '#eceae4', borderRadius: 14, padding: 4 },
  segmentoBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  segmentoAtivo: { backgroundColor: '#ffffff' },
  segmentoTexto: { color: '#71717a', fontSize: 13, fontWeight: '600' },
  segmentoTextoAtivo: { color: '#18181b' },
  label: { color: '#71717a', fontSize: 13, fontWeight: '600', marginTop: 14, marginBottom: 6 },
  hintTexto: { color: '#71717a', fontSize: 12, marginTop: 4 },
  listaWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  pill: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#eceae4', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 16, marginRight: 8, marginBottom: 8 },
  pillTexto: { color: '#18181b', fontSize: 13, fontWeight: '600' },
  emojiPill: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#eceae4', padding: 10, borderRadius: 14, marginRight: 8, marginBottom: 8 },
  coresLinha: { flexDirection: 'row', alignItems: 'center' },
  bolinhaCor: { width: 30, height: 30, borderRadius: 15, marginRight: 12 },
  bolinhaSelecionada: { borderWidth: 2.5, borderColor: '#18181b' },
  divisor: { height: 1, backgroundColor: '#eceae4', marginVertical: 18 },
  btnLembrete: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e4e4e7', paddingHorizontal: 12, paddingVertical: 14, borderRadius: 14 },
  btnSecundarioAjuste: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e4e4e7', padding: 14, borderRadius: 14, alignItems: 'center', marginBottom: 10 },
  btnSecundarioAjusteTexto: { color: '#18181b', fontSize: 13, fontWeight: '600' },
  areaFoto: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#eceae4', borderRadius: 18, minHeight: 160, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  areaFotoTexto: { fontSize: 14, fontWeight: '600' },
  previewFoto: { width: '100%', height: 220 },
  linkDiscreto: { alignItems: 'center', paddingVertical: 12 },
  linkDiscretoTexto: { color: '#71717a', fontSize: 12 },
  input: { backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e4e4e7', color: '#18181b', padding: 14, borderRadius: 14, fontSize: 14 },
  btnPrimario: { padding: 15, borderRadius: 16, alignItems: 'center', marginTop: 20 },
  btnPrimarioTexto: { color: '#ffffff', fontWeight: '700', fontSize: 15 },

  tabBar: { flexDirection: 'row', backgroundColor: '#ffffff', borderTopWidth: 1, borderTopColor: '#eceae4', paddingBottom: 4 },
  tabBtn: { flex: 1, paddingVertical: 9, alignItems: 'center' },
  tabIcon: { fontSize: 17 },
  tabTexto: { fontSize: 11, fontWeight: '600', marginTop: 2 },
});
```

---
