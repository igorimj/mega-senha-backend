const express = require('express');
const { WebSocketServer } = require('ws');
const { createServer } = require('http');
const { v4: uuidv4 } = require('uuid');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
const server = createServer(app);
const wss = new WebSocketServer({ server });

// ─── 1000 unique words ────────────────────────────────────────────────────────
const WORDS = [
  "abacaxi","abismo","abraço","abrigo","absurdo","acaso","aceno","acesso","acidente","acorde",
  "acusação","adega","adeus","admirar","adorno","adulto","adversário","advogado","afago","afeto",
  "agência","agonia","agravo","ajuda","alarme","alegria","alerta","alface","alívio","almoço",
  "almofada","altar","amargo","ambição","amizade","amuleto","ancião","angústia","animal","ansioso",
  "aparelho","aperto","aplauso","apoio","aposta","aprendiz","apuros","aquário","árbitro","arco",
  "ardor","aroma","artigo","asilo","assalto","assombro","atalho","atenção","auge","aurora",
  "aviso","azedo","bairro","balanço","bálsamo","barulho","batalha","beleza","bênção","bloqueio",
  "bocado","branco","bravura","brinde","brilho","buraco","cabana","cabelo","caminho","capítulo",
  "carência","caridade","cartão","casaco","cautela","céu","chantagem","charme","choque","chuva",
  "cidade","clareza","cobarde","colapso","colega","colheita","combate","conquista","conselho","coragem",
  "coração","cordão","cortina","cozinha","criança","crise","cuidado","culpa","curioso","dança",
  "decisão","degrau","demência","desafio","descanso","descoberta","desejo","desgraça","destino","desvio",
  "dever","dinheiro","direito","discurso","distância","dívida","domínio","dúvida","eclipse","economia",
  "educação","egoísmo","elegância","emprego","encanto","enredo","ensaio","equipe","erro","esforço",
  "espelho","esperança","espírito","estação","estratégia","exame","exemplo","êxito","expedição","fama",
  "fantasia","fartura","favor","felicidade","ferida","festa","fidelidade","floresta","força","fortuna",
  "fracasso","fronteira","fruto","fuga","fundação","furacão","futuro","ganância","generosidade","glória",
  "golpe","graça","gratidão","guarda","guerra","herança","herói","história","honra","humildade",
  "humor","ilusão","imagem","impulso","incêndio","incerteza","inimigo","inocência","instinto","inteligência",
  "inveja","irmão","janela","jardim","jornada","juízo","justiça","labirinto","laço","lagoa",
  "lamento","lenda","liberdade","limite","lógica","loucura","luta","magia","maldade","mansidão",
  "máscara","melodia","memória","mensagem","mentira","mestre","medo","milagre","missão","modelo",
  "morada","motivo","mudança","natureza","nobreza","nostalgia","novidade","obstáculo","olhar","oração",
  "ordem","orgulho","pacto","padrão","palavra","parede","parceiro","partida","pausa","perda",
  "perigo","perseverança","planejamento","pobreza","poder","posição","potência","prece","preguiça","prêmio",
  "presente","problema","proteção","projeto","promessa","prova","prudência","raiva","realidade","rebeldia",
  "recomeço","recurso","refúgio","regra","reino","remédio","renovação","resistência","retorno","revelação",
  "revolta","risco","ritual","rival","ruína","sabedoria","sacrifício","saudade","segredo","sentença",
  "simpatia","sinal","solução","sonho","sorte","sossego","sofrimento","sucesso","suspeita","talento",
  "tarefa","tensão","teoria","tesouro","testemunho","tirania","tolerância","trabalho","traição","triunfo",
  "tristeza","troféu","turbulência","unidade","urgência","valentia","valor","vergonha","vitória","vulnerável",
  "ânsia","ética","índole","ócio","último","âncora","ápice","êxtase","ônus","único",
  "abandono","abatimento","abertura","acolhida","adaptação","afirmação","agilidade","agitação","agressão","alienação",
  "amabilidade","amparo","análise","anonimato","aptidão","armadilha","arrogância","ascensão","aspiração","assédio",
  "assertividade","assiduidade","associação","austeridade","autenticidade","autoestima","autonomia","benevolência","carisma","clarividência",
  "coerência","competência","compromisso","concentração","confiança","conformidade","contemplação","controle","convicção","cooperação",
  "criatividade","cumplicidade","determinação","devoção","dignidade","diplomacia","disciplina","discernimento","discrição","eficiência",
  "empatia","encorajamento","equilíbrio","essência","estabilidade","excelência","expansão","experiência","exploração","expressão",
  "firmeza","flexibilidade","foco","franqueza","gentileza","harmonia","hierarquia","idealismo","identidade","independência",
  "iniciativa","inovação","inspiração","integridade","introspecção","intuição","lealdade","liderança","maturidade","mobilidade",
  "moderação","moralidade","motivação","objetividade","obrigação","oportunidade","otimismo","paciência","parceria","participação",
  "ponderação","precisão","princípio","prioridade","propósito","qualidade","reciprocidade","reconhecimento","reflexão","relevância",
  "reputação","resolução","responsabilidade","sensibilidade","sinceridade","solidariedade","transparência","versatilidade","visibilidade","vivência",
  "abundância","aceitação","acessibilidade","acolhimento","acúmulo","afluência","agradecimento","alegação","aliança","alinhamento",
  "almejo","altruísmo","ambivalência","amplificação","ancoragem","antecipação","antítese","aparência","aperfeiçoamento","aproximação",
  "arbitrariedade","armonização","arrebatamento","articulação","aspecto","atemporalidade","ativação","atração","atualização","autoconhecimento",
  "autoridade","base","belicosidade","brevidade","burocracia","capacidade","celebração","circulação","claridade","clemência",
  "coexistência","colisão","colorido","combatividade","compartilhamento","compaixão","complementaridade","complexidade","concessão","conciliação",
  "conforto","congruência","consciência","consenso","consolidação","continuidade","contribuição","convivência","credibilidade","crescimento",
  "cuidadosidade","culminância","desordem","diálogo","diferença","dificuldade","dinamismo","direcionamento","discordância","diversidade",
  "elaboração","emancipação","emergência","emoção","encantamento","engajamento","entendimento","entusiasmo","espontaneidade","estímulo",
  "evolução","excesso","facilidade","fascinação","fluência","fluxo","formação","fragilidade","fragmentação","fundamento",
  "fusão","geração","genuinidade","governança","graciosidade","grandiosidade","gratificação","habilidade","idealização","iluminação",
  "impacto","implementação","inclusão","indagação","individuação","inevitabilidade","influência","infraestrutura","intencionalidade","interação",
  "interdependência","interpretação","intervenção","invisibilidade","ironia","junção","legitimidade","leveza","linearidade","lucidez",
  "magnificência","manifestação","mediação","modelagem","multiplicidade","narrativa","necessidade","negociação","neutralidade","objetivação",
  "observação","ordenação","originalidade","oscilação","plenitude","pluralidade","potencialidade","praticidade","preservação","protagonismo",
  "pureza","questionamento","radicalidade","razoabilidade","recriação","redistribuição","referência","refinamento","reinvenção","relacionamento",
  "representação","reverência","ritmo","robustez","serenidade","significado","singularidade","sistematização","sofisticação","subjetividade",
  "superação","sustentabilidade","totalidade","trajetória","transformação","universalidade","utilidade","validade","viabilidade","vitalidade",
  "abóbora","acácia","algodão","amendoim","amora","ananás","andorinha","anta","arara","arbusto",
  "areia","arranha","arroz","avelã","azeitona","bambu","banana","batata","beija-flor","besouro",
  "beterraba","borboleta","brócolis","bugio","cacto","caipira","caju","camarão","camelo","canela",
  "canguru","capivara","caranguejo","castanha","cenoura","cereja","cigarra","coco","cogumelo","coelho",
  "colibri","coruja","cravo","crocodilo","dendê","dourado","ervilha","espadarte","espinafre","faisão",
  "falcão","ferreiro","figo","flamingo","formiga","framboesa","gavião","gengibre","girafa","goiaba",
  "graúna","grifo","groselha","guaraná","hibisco","hortelã","inhame","jacarandá","jacaré","jambo",
  "javali","jenipapo","jiboia","jiló","juriti","kiwi","lagarto","lagosta","laranja","lichia",
  "limoeiro","lince","lontra","louro","macaxeira","macuco","maracujá","margarida","mariscos","marmelo",
  "marmota","marruá","marsupial","maxixe","melancia","melão","mexilhão","migrante","mingau","minhoca",
  "morango","mostarda","nectarina","nimbu","nogueira","noz","orca","orquídea","ostras","ouriço",
  "palmito","papagaio","papaia","pato","pavão","pepino","pêra","peroba","pêssego","pinheiro",
  "piranha","pitanga","pitaya","polvo","porco","puma","quiabo","quivi","raposa","rãzinha",
  "reidra","rinoceronte","rola","romena","salmão","sapo","sardinha","saúva","sisal","sorvete",
  "tamarindo","tangerina","tapir","taturana","tilápia","tomate","tucano","tubarão","tuco","umbu",
  "urtiga","urucum","urso","uva","veado","vergalho","viúva","zebra","abajur","almanaque",
  "almofariz","alpendre","alqueire","altaneiro","amolgado","ampulheta","anedota","antolho","apanágio","apólice",
  "arabesco","arataca","arcabouço","arcaico","arfagem","armazém","arquétipo","arrazoado","arrebique","arrimo",
  "arruaça","artesão","asneira","assoalho","atalaia","atavismo","atiçar","atilado","ativo","atormentar",
  "atroz","avença","avesso","azáfama","bagunça","balburdia","balbúrdia","balcão","banzeiro","barafunda",
  "barregã","bastidor","batedor","batel","baubau","bazófia","bedelho","belacap","beleguim","berro",
  "bisavô","bisneto","bocejo","bodega","boemia","bolandeiro","boldrié","boquiaberto","borracha","botequim",
  "bravata","brejeiro","bricolagem","bronca","bugiganga","burburinho","burocrático","caçamba","calombo","cangalha",
  "cantochão","capanga","carimbo","casario","catinga","cauteloso","cavanhaque","celeuma","chafurdo","chaleira",
  "chancela","charlatão","chimarrão","chocalho","clangem","clarão","cobiça","colcha","coletivo","compilação",
  "compadre","compêndio","conceito","conchavo","conotação","contenda","contorno","convescote","corisco","cortiço",
  "covil","crendice","criancice","crisálida","crivo","deambular","debandar","debique","debruçar","delação",
  "deleite","demanda","desajuste","descalabro","descaso","desconforto","desdém","desencontro","desfalque","desfolhar",
  "desgarrar","desgoverno","deslize","desmazelo","desorientar","despacho","desperdício","destempero","desventura","devaneio",
  "discrepância","displicência","dissabor","emboscada","embrulho","embuste","empenho","empolgação","encarecimento","encargo",
  "encrespado","enfado","engenhoca","enroscar","entrave","envergonhado","equívoco","esbanjamento","esbórnia","esbraseado",
  "escárnio","escarpa","escoadouro","escoamento","escombro","esculhambação","esfarrapado","esfomeado","esganar","esgotamento",
  "esnobe","esparramo","espelunca","espernear","espreguiçar","esgueirar","estorvo","estrago","estrepada","estrondoso",
  "esvaziar","estrangeiro","exaltação","admiração","adversidade","afabilidade","altivez","ansiedade","aprendizado","argumentação",
  "artesanato","autossuficiência","balizamento","benfeitoria","bonhomia","candura","celeridade","coletividade","comprometimento","contundência",
  "cordialidade","criação","defensividade","deferência","degeneração","deliberação","delimitação","deontologia","destreza","devotamento",
  "eloquência","encaminhamento","encontro","engenhosidade","entreajuda","equanimidade","estoicismo","etiqueta","exatidão","exuberância",
  "fecundidade","fervor","fidelização","fineza","formalidade","fruição","generatividade","gestão","gratuidade","guarida",
  "habilitação","hospitalidade","humanização","ilação","impassibilidade","impetus","incumbência","indicação","indulgência","inércia",
  "inferência","ingenuidade","integração","intrepidez","irresistibilidade","jubileu","lhaneza","magnificação","mansão","merecimento"
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function norm(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'').trim();
}

// ─── Room factory ─────────────────────────────────────────────────────────────
const rooms = new Map();

function createRoom(cfg) {
  const code = Math.random().toString(36).slice(2, 7).toUpperCase();
  // Up to 4 teams, 2 players each
  const teams = [
    { name: cfg.t1name, players: [], score: 0, dicaIdx: 0 },
    { name: cfg.t2name, players: [], score: 0, dicaIdx: 0 },
    { name: cfg.t3name || 'Time 3', players: [], score: 0, dicaIdx: 0 },
    { name: cfg.t4name || 'Time 4', players: [], score: 0, dicaIdx: 0 },
  ];
  const room = {
    code, cfg,
    teams,
    activeTeams: 2,          // grows as players join teams 3 & 4
    phase: 'lobby',
    clients: new Map(),
    game: null,
    tiebreak: false, tbRound: 0, tbScores: [0, 0], tbDicaIdx: [0, 0],
    history: [],
    readySet: new Set(),
    timerInterval: null,
    tieVotes: new Map(),
    tieConfirmed: new Set(),
    tieTimerInterval: null,
  };
  rooms.set(code, room);
  return room;
}

function broadcast(room, msg, excludeId = null) {
  const data = JSON.stringify(msg);
  room.clients.forEach((c, sid) => {
    if (sid !== excludeId && c.ws.readyState === 1) c.ws.send(data);
  });
}
function sendTo(ws, msg) { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); }

function roomSnapshot(room) {
  return {
    phase: room.phase,
    teams: room.teams.map(t => ({ name: t.name, players: t.players, score: t.score })),
    cfg: room.cfg,
    tiebreak: room.tiebreak, tbScores: room.tbScores, history: room.history,
  };
}

function buildVoteSnapshot(room) {
  const votes = {}; const confirmed = [];
  room.tieVotes.forEach((vote, sid) => {
    const c = room.clients.get(sid);
    if (c && c.name) {
      votes[c.name] = vote;
      if (room.tieConfirmed.has(sid)) confirmed.push(c.name);
    }
  });
  return { votes, confirmed };
}

// How many teams have at least 1 player
function filledTeams(room) {
  return room.teams.filter(t => t.players.length > 0).length;
}
// How many teams have exactly 2 players (complete pairs)
function completePairs(room) {
  return room.teams.filter(t => t.players.length === 2).length;
}
// Minimum teams needed to start (at least 2 complete pairs)
const MIN_PAIRS = 2;

// Players that have joined a team
function activePlayers(room) {
  return [...room.clients.values()].filter(c => c.teamIdx !== null);
}

// Send word ONLY to dica player of current team, ONLY when round is active
function sendWordToDica(room) {
  const g = room.game;
  if (!g || g.wordIdx >= g.roundWords.length) return;
  const word = g.roundWords[g.wordIdx];
  const dicaIdx = room.tiebreak ? room.tbDicaIdx[g.curTeam] : room.teams[g.curTeam].dicaIdx;
  room.clients.forEach(c => {
    if (c.teamIdx === g.curTeam && c.playerIdx === dicaIdx) {
      sendTo(c.ws, { type: 'your-word', word });
    }
  });
}

function startRound(room) {
  const isTB = room.tiebreak;
  // Only cycle through teams that have players
  const activeTeamIdxs = room.teams
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.players.length === 2)
    .map(({ i }) => i);

  let curTeam;
  if (isTB) {
    curTeam = activeTeamIdxs[room.tbRound % activeTeamIdxs.length];
  } else {
    curTeam = activeTeamIdxs[room.game.curRound % activeTeamIdxs.length];
  }

  const count = isTB ? 7 : 5;
  const words = [];
  for (let i = 0; i < count; i++) {
    words.push(room.game.wordPool[room.game.poolIdx % room.game.wordPool.length]);
    room.game.poolIdx++;
  }

  room.game.curTeam   = curTeam;
  room.game.roundWords = words;
  room.game.wordIdx    = 0;
  // skipped words list (indices of words already skipped this round)
  room.game.skippedSet = new Set();
  room.game.chatTurn   = 'dica';
  room.game.messages   = [];
  room.game.pills      = words.map((_, i) => ({ label: `${i + 1}.`, state: 'pending' }));
  room.game.timeLeft   = room.cfg.duration || 60;
  room.phase           = 'ready-check';
  room.readySet.clear();

  const t        = room.teams[curTeam];
  const dicaIdx  = isTB ? room.tbDicaIdx[curTeam] : t.dicaIdx;
  const guessIdx = 1 - dicaIdx;
  const rn = isTB
    ? `Desempate #${Math.floor(room.tbRound / 2) + 1}`
    : `Rodada ${Math.floor(room.game.curRound / activeTeamIdxs.length) + 1}/${room.cfg.rounds}`;

  // Tell each client their role — NO word yet (word only after round-go)
  room.clients.forEach(c => {
    const isMyTeam = c.teamIdx === curTeam;
    let myRole = 'spectator';
    if (isMyTeam) myRole = c.playerIdx === dicaIdx ? 'dica' : 'adivinhador';
    sendTo(c.ws, {
      type: 'round-start',
      curTeam, rn, myRole,
      teamName:  t.name,
      dicaName:  t.players[dicaIdx]  || '?',
      guessName: t.players[guessIdx] || '?',
      wordCount: count,
      tiebreak:  isTB,
      scores:    room.teams.map(x => x.score),
      tbScores:  room.tbScores,
      duration:  room.cfg.duration || 60,
      canSkipNext: true,   // next word exists at start
    });
  });
}

function startTimer(room) {
  clearInterval(room.timerInterval);
  const duration = room.cfg.duration || 60;
  room.game.timeLeft = duration;
  room.timerInterval = setInterval(() => {
    room.game.timeLeft--;
    broadcast(room, { type: 'tick', timeLeft: room.game.timeLeft });
    if (room.game.timeLeft <= 0) {
      clearInterval(room.timerInterval);
      broadcast(room, { type: 'chat-system', text: '⏰ Tempo esgotado!' });
      endTurn(room);
    }
  }, 1000);
}

function endTurn(room) {
  clearInterval(room.timerInterval);
  room.phase = 'between';

  const activeTeamIdxs = room.teams
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => t.players.length === 2)
    .map(({ i }) => i);
  const totalRounds = room.cfg.rounds * activeTeamIdxs.length;

  if (room.tiebreak) {
    room.tbDicaIdx[room.game.curTeam] = 1 - room.tbDicaIdx[room.game.curTeam];
    room.tbRound++;
    if (room.tbRound % activeTeamIdxs.length === 0) {
      const maxTB = Math.max(...room.teams.map((_, i) => room.tbScores[i] || 0));
      const winners = room.teams.filter((_, i) => (room.tbScores[i] || 0) === maxTB);
      if (winners.length === 1) { endGame(room); return; }
      room.tbScores = room.teams.map(() => 0);
    }
    broadcast(room, { type: 'turn-end', tiebreak: true, tbScores: room.tbScores, scores: room.teams.map(t => t.score) });
    setTimeout(() => startRound(room), 1500);
  } else {
    room.teams[room.game.curTeam].dicaIdx = 1 - room.teams[room.game.curTeam].dicaIdx;
    room.game.curRound++;
    if (room.game.curRound >= totalRounds) {
      const maxScore = Math.max(...room.teams.map(t => t.score));
      const winners  = room.teams.filter(t => t.score === maxScore);
      if (winners.length === 1) {
        endGame(room);
        return;
      }
      // Multiple teams tied — open vote
      openTieVote(room);
      return;
    }
    broadcast(room, { type: 'turn-end', tiebreak: false, scores: room.teams.map(t => t.score) });
    setTimeout(() => startRound(room), 1500);
  }
}

// ─── Tie-vote ─────────────────────────────────────────────────────────────────
const TIE_SECS = 15;

function openTieVote(room) {
  room.phase = 'tie-vote';
  room.tieVotes.clear();
  room.tieConfirmed.clear();
  clearInterval(room.tieTimerInterval);
  let remaining = TIE_SECS;
  broadcast(room, { type: 'tie', scores: room.teams.map(t => t.score), history: room.history });
  room.tieTimerInterval = setInterval(() => {
    remaining--;
    broadcast(room, { type: 'tie-tick', remaining });
    if (remaining <= 0) { clearInterval(room.tieTimerInterval); resolveTie(room, 'timeout'); }
  }, 1000);
}

function resolveTie(room, reason) {
  clearInterval(room.tieTimerInterval);
  if (room.phase !== 'tie-vote') return;
  const votes   = [...room.tieVotes.values()];
  const players = activePlayers(room);
  const allTB   = votes.length === players.length && votes.every(v => v === 'tiebreak');
  const allEnd  = votes.length === players.length && votes.every(v => v === 'end');

  if (reason === 'timeout' || (!allTB && !allEnd)) {
    room.phase = 'final';
    broadcast(room, {
      type: 'tie-result', result: 'end',
      reason: reason === 'timeout' ? 'timeout' : 'no-consensus',
      winner: -1, scores: room.teams.map(t => t.score),
      teams: room.teams.map(t => t.name), history: room.history,
    });
  } else if (allTB) {
    room.tiebreak   = true;
    room.tbRound    = 0;
    room.tbScores   = room.teams.map(() => 0);
    room.tbDicaIdx  = room.teams.map(() => 0);
    room.game.wordPool = shuffle(WORDS);
    room.game.poolIdx  = 0;
    room.phase = 'playing';
    room.readySet.clear();
    broadcast(room, { type: 'tie-result', result: 'tiebreak', scores: room.teams.map(t => t.score) });
    setTimeout(() => startRound(room), 600);
  } else {
    room.phase = 'final';
    broadcast(room, {
      type: 'tie-result', result: 'end', reason: 'unanimous-end', winner: -1,
      scores: room.teams.map(t => t.score), teams: room.teams.map(t => t.name), history: room.history,
    });
  }
}

function endGame(room) {
  clearInterval(room.timerInterval);
  room.phase = 'final';
  const scores = room.tiebreak ? room.tbScores : room.teams.map(t => t.score);
  const max    = Math.max(...scores);
  const winner = scores.indexOf(max);
  broadcast(room, {
    type: 'game-over',
    scores: room.teams.map(t => t.score),
    tbScores:  room.tbScores,
    tiebreak:  room.tiebreak,
    winner,
    winnerName: room.teams[winner]?.name || '',
    teams:  room.teams.map(t => t.name),
    history: room.history,
  });
}

// ─── Broadcast skip state ─────────────────────────────────────────────────────
function broadcastSkipState(room) {
  const g = room.game;
  // Can skip if there is a word AFTER the current one that hasn't been skipped yet
  const nextExists = g.roundWords.slice(g.wordIdx + 1).some((_, offset) => {
    return !g.skippedSet.has(g.wordIdx + 1 + offset);
  });
  broadcast(room, { type: 'skip-state', canSkip: nextExists });
}

// ─── WebSocket ────────────────────────────────────────────────────────────────
wss.on('connection', ws => {
  const socketId = uuidv4();
  let currentRoom = null;

  ws.on('message', raw => {
    let msg; try { msg = JSON.parse(raw); } catch { return; }

    // create-room
    if (msg.type === 'create-room') {
      const dur = [60, 90, 120].includes(Number(msg.duration)) ? Number(msg.duration) : 60;
      const room = createRoom({
        t1name:   (msg.t1name || 'Time 1').slice(0, 30),
        t2name:   (msg.t2name || 'Time 2').slice(0, 30),
        t3name:   (msg.t3name || 'Time 3').slice(0, 30),
        t4name:   (msg.t4name || 'Time 4').slice(0, 30),
        rounds:   Math.max(1, Math.min(10, parseInt(msg.rounds) || 5)),
        duration: dur,
      });
      currentRoom = room;
      room.clients.set(socketId, { ws, teamIdx: null, playerIdx: null, name: null });
      sendTo(ws, { type: 'room-created', code: room.code, ...roomSnapshot(room) });
    }

    // join-room
    else if (msg.type === 'join-room') {
      const code = (msg.code || '').toUpperCase().slice(0, 5);
      const room = rooms.get(code);
      if (!room) { sendTo(ws, { type: 'error', text: 'Sala não encontrada.' }); return; }
      if (room.phase !== 'lobby') { sendTo(ws, { type: 'error', text: 'Esta partida já começou.' }); return; }
      currentRoom = room;
      room.clients.set(socketId, { ws, teamIdx: null, playerIdx: null, name: null });
      sendTo(ws, { type: 'room-joined', code: room.code, ...roomSnapshot(room) });
    }

    // choose-team
    else if (msg.type === 'choose-team') {
      const room = currentRoom;
      if (!room || room.phase !== 'lobby') return;
      const ti   = parseInt(msg.teamIdx);
      if (ti < 0 || ti > 3) return;
      const name = (msg.name || '').trim().slice(0, 20);
      if (!name) { sendTo(ws, { type: 'error', text: 'Digite seu nome.' }); return; }
      const team = room.teams[ti];
      if (team.players.length >= 2) { sendTo(ws, { type: 'error', text: 'Time já está cheio.' }); return; }
      const allNames = room.teams.flatMap(t => t.players);
      if (allNames.includes(name)) { sendTo(ws, { type: 'error', text: 'Este nome já está em uso.' }); return; }
      const pi = team.players.length;
      team.players.push(name);
      const c = room.clients.get(socketId);
      c.teamIdx = ti; c.playerIdx = pi; c.name = name;
      sendTo(ws, { type: 'team-chosen', teamIdx: ti, playerIdx: pi, name });
      const pairs = completePairs(room);
      broadcast(room, {
        type: 'lobby-update',
        teams: room.teams.map(t => ({ name: t.name, players: t.players })),
        completePairs: pairs,
        canStart: pairs >= MIN_PAIRS,
      });
    }

    // player-ready (lobby)
    else if (msg.type === 'player-ready') {
      const room = currentRoom;
      if (!room || room.phase !== 'lobby') return;
      const c = room.clients.get(socketId);
      if (!c || c.teamIdx === null) return;
      // Only count players in complete pairs
      if (room.teams[c.teamIdx].players.length < 2) return;
      room.readySet.add(socketId);
      // Total players in complete pairs
      const playersInPairs = room.teams
        .filter(t => t.players.length === 2)
        .reduce((s, t) => s + t.players.length, 0);
      broadcast(room, { type: 'ready-update', readyCount: room.readySet.size, total: playersInPairs });
      if (room.readySet.size >= playersInPairs && completePairs(room) >= MIN_PAIRS) {
        room.readySet.clear();
        room.phase = 'playing';
        room.game = {
          wordPool: shuffle(WORDS), poolIdx: 0, curRound: 0, curTeam: 0,
          roundWords: [], wordIdx: 0, skippedSet: new Set(), chatTurn: 'dica',
          messages: [], pills: [], timeLeft: room.cfg.duration || 60,
        };
        broadcast(room, { type: 'all-ready' });
        setTimeout(() => startRound(room), 500);
      }
    }

    // round-ready
    else if (msg.type === 'round-ready') {
      const room = currentRoom;
      if (!room || room.phase !== 'ready-check') return;
      const c = room.clients.get(socketId);
      if (!c || c.teamIdx === null) return;
      if (room.teams[c.teamIdx].players.length < 2) return;
      room.readySet.add(socketId);
      const playersInPairs = room.teams
        .filter(t => t.players.length === 2)
        .reduce((s, t) => s + t.players.length, 0);
      broadcast(room, { type: 'ready-update', readyCount: room.readySet.size, total: playersInPairs });
      if (room.readySet.size >= playersInPairs) {
        room.readySet.clear();
        room.phase = 'playing';
        broadcast(room, { type: 'round-go' });
        // NOW send the word to the dica player (only after all ready)
        sendWordToDica(room);
        broadcastSkipState(room);
        startTimer(room);
      }
    }

    // get-word (dica requests current word)
    else if (msg.type === 'get-word') {
      const room = currentRoom;
      if (!room || !room.game || room.phase !== 'playing') return;
      const c = room.clients.get(socketId);
      if (!c) return;
      const g = room.game;
      const dicaIdx = room.tiebreak ? room.tbDicaIdx[g.curTeam] : room.teams[g.curTeam].dicaIdx;
      if (c.teamIdx === g.curTeam && c.playerIdx === dicaIdx && g.wordIdx < g.roundWords.length) {
        sendTo(ws, { type: 'your-word', word: g.roundWords[g.wordIdx] });
      }
    }

    // chat-msg
    else if (msg.type === 'chat-msg') {
      const room = currentRoom;
      if (!room || room.phase !== 'playing') return;
      const g = room.game;
      const c = room.clients.get(socketId);
      if (!c || c.teamIdx !== g.curTeam) return;
      const ti = c.teamIdx; const pi = c.playerIdx;
      const t  = room.teams[ti];
      const dicaIdx  = room.tiebreak ? room.tbDicaIdx[ti] : t.dicaIdx;
      const guessIdx = 1 - dicaIdx;
      const word = g.roundWords[g.wordIdx];
      const text = (msg.text || '').trim();
      if (!text) return;

      // No spaces allowed
      if (/\s/.test(text)) {
        sendTo(ws, { type: 'violation', text: 'Apenas UMA palavra por vez — frases são proibidas!' });
        return;
      }

      if (g.chatTurn === 'dica') {
        if (pi !== dicaIdx) return;
        const wordN = norm(word); const textN = norm(text);
        const root  = wordN.length >= 5 ? wordN.slice(0, Math.ceil(wordN.length * 0.65)) : wordN;
        if (textN === wordN || (root.length >= 4 && textN.includes(root))) {
          sendTo(ws, { type: 'violation', text: `Proibido usar o radical de "${word}"!` });
          return;
        }
        g.messages.push({ side: 'dica', name: t.players[dicaIdx], text });
        broadcast(room, { type: 'chat-msg', side: 'dica', name: t.players[dicaIdx], text });
        g.chatTurn = 'adivinhador';
        broadcast(room, { type: 'turn-change', chatTurn: 'adivinhador' });

      } else {
        if (pi !== guessIdx) return;
        g.messages.push({ side: 'adivinhador', name: t.players[guessIdx], text });
        broadcast(room, { type: 'chat-msg', side: 'adivinhador', name: t.players[guessIdx], text });

        if (norm(text) === norm(word)) {
          if (room.tiebreak) room.tbScores[ti] = (room.tbScores[ti] || 0) + 1;
          else t.score++;
          g.pills[g.wordIdx] = { label: `${g.wordIdx + 1}. ${word}`, state: 'ok' };
          room.history.push({ teamIdx: ti, team: t.name, word, result: 'acerto' });
          broadcast(room, {
            type: 'word-correct', word,
            playerName: t.players[guessIdx],
            scores: room.teams.map(x => x.score),
            tbScores: room.tbScores, pills: g.pills,
          });
          g.wordIdx++; g.lastSkipped = -1;
          if (g.wordIdx >= g.roundWords.length) {
            clearInterval(room.timerInterval);
            broadcast(room, { type: 'chat-system', text: '✅ Todas as palavras concluídas!' });
            setTimeout(() => endTurn(room), 900);
          } else {
            g.chatTurn = 'dica';
            broadcast(room, { type: 'next-word', wordIdx: g.wordIdx, chatTurn: 'dica', pills: g.pills });
            sendWordToDica(room);
            broadcastSkipState(room);
          }
        } else {
          broadcast(room, { type: 'wrong-answer', name: t.players[guessIdx] });
          g.chatTurn = 'dica';
          broadcast(room, { type: 'turn-change', chatTurn: 'dica' });
        }
      }
    }

    // skip-word — moves to NEXT word, not end of list
    else if (msg.type === 'skip-word') {
      const room = currentRoom;
      if (!room || room.phase !== 'playing') return;
      const g = room.game;
      const c = room.clients.get(socketId);
      if (!c) return;
      const ti = c.teamIdx; const pi = c.playerIdx;
      const dicaIdx = room.tiebreak ? room.tbDicaIdx[ti] : room.teams[ti].dicaIdx;
      if (pi !== dicaIdx || ti !== g.curTeam) return;

      // Find next non-skipped word after current
      let nextIdx = -1;
      for (let i = g.wordIdx + 1; i < g.roundWords.length; i++) {
        if (!g.skippedSet.has(i)) { nextIdx = i; break; }
      }

      if (nextIdx === -1) {
        sendTo(ws, { type: 'violation', text: 'Não há próxima palavra disponível — continue com esta!' });
        broadcast(room, { type: 'skip-state', canSkip: false });
        return;
      }

      const word = g.roundWords[g.wordIdx];
      room.history.push({ teamIdx: ti, team: room.teams[ti].name, word, result: 'pulou' });
      g.pills[g.wordIdx] = { label: `${g.wordIdx + 1}. ${word}`, state: 'skip' };
      g.skippedSet.add(g.wordIdx);
      g.wordIdx  = nextIdx;
      g.chatTurn = 'dica';

      broadcast(room, { type: 'word-skipped', word, wordIdx: g.wordIdx, pills: g.pills, chatTurn: 'dica' });
      sendWordToDica(room);
      broadcastSkipState(room);
    }

    // infraction
    else if (msg.type === 'infraction') {
      const room = currentRoom;
      if (!room || room.phase !== 'playing') return;
      const g = room.game;
      const c = room.clients.get(socketId);
      if (!c) return;
      const ti = c.teamIdx; const pi = c.playerIdx;
      const dicaIdx = room.tiebreak ? room.tbDicaIdx[ti] : room.teams[ti].dicaIdx;
      if (pi !== dicaIdx || ti !== g.curTeam) return;
      const word = g.roundWords[g.wordIdx];
      room.history.push({ teamIdx: ti, team: room.teams[ti].name, word, result: 'infração' });
      g.pills[g.wordIdx] = { label: `${g.wordIdx + 1}. ${word}`, state: 'infr' };
      g.wordIdx++; g.skippedSet = new Set([...g.skippedSet].filter(i => i < g.wordIdx));
      broadcast(room, { type: 'infraction-done', word, wordIdx: g.wordIdx, pills: g.pills });
      if (g.wordIdx >= g.roundWords.length) {
        clearInterval(room.timerInterval);
        setTimeout(() => endTurn(room), 700);
      } else {
        g.chatTurn = 'dica';
        broadcast(room, { type: 'next-word', wordIdx: g.wordIdx, chatTurn: 'dica', pills: g.pills });
        sendWordToDica(room);
        broadcastSkipState(room);
      }
    }

    // tie-vote
    else if (msg.type === 'tie-vote') {
      const room = currentRoom;
      if (!room || room.phase !== 'tie-vote') return;
      const c = room.clients.get(socketId);
      if (!c || c.teamIdx === null) return;
      room.tieVotes.set(socketId, msg.vote === 'tiebreak' ? 'tiebreak' : 'end');
      const snap = buildVoteSnapshot(room);
      broadcast(room, { type: 'tie-vote-update', votes: snap.votes, confirmed: snap.confirmed });
    }

    // tie-vote-confirm
    else if (msg.type === 'tie-vote-confirm') {
      const room = currentRoom;
      if (!room || room.phase !== 'tie-vote') return;
      const c = room.clients.get(socketId);
      if (!c || c.teamIdx === null || !room.tieVotes.has(socketId)) return;
      room.tieConfirmed.add(socketId);
      const snap = buildVoteSnapshot(room);
      broadcast(room, { type: 'tie-vote-update', votes: snap.votes, confirmed: snap.confirmed });
      const players = activePlayers(room);
      if (room.tieConfirmed.size >= players.length) {
        clearInterval(room.tieTimerInterval);
        resolveTie(room, 'all-confirmed');
      }
    }

    // tie-timeout fallback
    else if (msg.type === 'tie-timeout') {
      const room = currentRoom;
      if (!room || room.phase !== 'tie-vote') return;
      clearInterval(room.tieTimerInterval);
      resolveTie(room, 'timeout');
    }
  });

  ws.on('close', () => {
    if (currentRoom) {
      currentRoom.clients.delete(socketId);
      if (currentRoom.clients.size > 0)
        broadcast(currentRoom, { type: 'player-left', message: 'Um jogador desconectou.' });
      if (currentRoom.phase === 'tie-vote') {
        clearInterval(currentRoom.tieTimerInterval);
        resolveTie(currentRoom, 'player-left');
      }
    }
  });

  ws.on('error', () => { if (currentRoom) currentRoom.clients.delete(socketId); });
});

app.get('/',       (_, res) => res.json({ ok: true, rooms: rooms.size, words: WORDS.length }));
app.get('/health', (_, res) => res.json({ ok: true }));
setInterval(() => { rooms.forEach((r, code) => { if (r.clients.size === 0) rooms.delete(code); }); }, 3600000);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Mega Senha on :${PORT} — ${WORDS.length} words`));
