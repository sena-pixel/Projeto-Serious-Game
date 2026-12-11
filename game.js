// =========================================================================
// PROTOCOLO BUNKER: ENIGMA — MOTOR DO JOGO (Poemas, Códice & Cartinhas Narradas)
// =========================================================================

const PALETTE = {
  void: "#12111a",
  slateDark: "#232630",
  slateMid: "#323642",
  brickDark: "#3b3742",
  brickLight: "#645e70",
  rustWood: "#5c4332",
  parchmentDim: "#cbc3b8",
  parchmentBright: "#f5f0e6",
  amber: "#e07a35",
  oliveWall: "#6b6652",
  oliveDark: "#454235",
  skin: "#bfa38a",
  red: "#d94848",
  green: "#48a868"
};

// Versos poéticos herméticos decifráveis cruzando pistas com O Códice do Vigia
const SCENARIOS = [
  {
    id: "ALFA",
    morseCode: "...--",
    morseDigit: 3,
    cipherText: "ORC",
    plainWord: "LUZ",
    rotors: [3, 8, 1],
    poem1: "Escuta o receptor na sala norte: ali, pontos de chuva e traços de trovão falam na língua antiga dos operadores de fio; conta onde os breves superam os longos por um passo.",
    poem2: "As três runas arquivadas na estante oscilam sob a Lei do Pêndulo: as pontas fogem para o Poente, mas o coração marcha rumo ao Levante — e nasce aquilo que rasga a treva.",
    poem3: "Convoca o que guia o errante no breu, a que guarda as cinzas frias e o ponto mais alto da abóbada celeste; grava seus três pesos nos cilindros."
  },
  {
    id: "BETA",
    morseCode: ".....",
    morseDigit: 5,
    cipherText: "XJQ",
    plainWord: "SOL",
    rotors: [7, 2, 3],
    poem1: "Na sala norte, o aparelho emite cinco batidas secas sem nenhum traço longo; decifra a escrita esquecida do fio para achar a medida exata do pêndulo.",
    poem2: "Sobre as três marcas de carvão guardadas no arquivo, deixa as extremidades caírem ao Poente e ergue o centro ao Levante; surgirá o astro que nunca entra no subsolo.",
    poem3: "Busca a que rasteja sem pés, a janela que vigia sem pálpebras e a chama presa no vidro; alinha seus três selos na porta."
  },
  {
    id: "GAMA",
    morseCode: "..---",
    morseDigit: 2,
    cipherText: "HGO",
    plainWord: "FIM",
    rotors: [5, 0, 4],
    poem1: "O receptor da sala norte canta sinais curtos seguidos de trovões demorados; traduz essa sequência de pontos e traços para descobrir o compasso da engrenagem.",
    poem2: "No pergaminho partido da biblioteca, empurra as bordas para o Poente e puxa o meio para o Levante; lerás o nome da última hora de toda jornada.",
    poem3: "Une o metal temperado na bigorna, o espelho colorido que guarda a pupila e a palma que moldou este abrigo."
  },
  {
    id: "DELTA",
    morseCode: "....-",
    morseDigit: 4,
    cipherText: "QWY",
    plainWord: "MAU",
    rotors: [4, 6, 8],
    poem1: "Pulsos febris antecedem um único lamento arrastado no aparelho norte; converte essa linguagem de pontos e traços para mover a roda.",
    poem2: "Das três cicatrizes da folha interceptada, recua as asas ao Poente e avança o eixo ao Levante; revelarás o presságio que adoece a mente.",
    poem3: "Reúne os dedos que fecharam a escotilha, o gancho que prende o navio ao fundo e o vaso selado do arquivo."
  },
  {
    id: "EPSILON",
    morseCode: ".----",
    morseDigit: 1,
    cipherText: "TZM",
    plainWord: "SAL",
    rotors: [7, 6, 3],
    poem1: "Um único ponto solitário precede quatro traços longos no receptor da sala norte; descobre qual código antigo transforma esses sinais em número.",
    poem2: "Nas três letras da folha rasgada, desliza as margens ao Poente e eleva o centro ao Levante; encontrarás o cristal branco que impede a podridão.",
    poem3: "Junta a víbora enroscada no cajado, o ferro que morde a areia do mar e a lamparina do vigia noturno."
  }
];

const IDENTITY_POEM =
  "Cinco enigmas numéricos repousam sobre o metal frio da sala sul-leste; conta suas casas na roda das vinte e seis letras e verás nascer a flor heliotrópica — mas apenas suas cinco primeiras pétalas cabem no cofre.";

const IDENTITY_PUZZLE = {
  badgeSerial: "[VII] — [IX] — [2×IX] — [I] — [XX−I]",
  targetName: "GIRAS"
};

let activeScenario = SCENARIOS[Math.floor(Math.random() * SCENARIOS.length)];
document.getElementById("hud-scenario").textContent = activeScenario.id;

// =========================================================================
// 2. SISTEMA DE ÁUDIO PROCEDURAL & NARRAÇÃO POR VOZ (PT-BR + MP3)
// =========================================================================
let audioCtx = null;
let audioEnabled = true;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playTone(freq, duration, type = "sine", vol = 0.08, delay = 0) {
  if (!audioEnabled) return;
  initAudio();
  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playClankSound() {
  playTone(95, 0.18, "sawtooth", 0.14, 0);
  playTone(62, 0.28, "square", 0.12, 0.06);
}

function playDoubtWhisperSound() {
  playTone(130, 0.35, "sine", 0.05, 0);
  playTone(123, 0.45, "triangle", 0.04, 0.15);
}

function playScenarioMorse() {
  if (!audioEnabled) return;
  initAudio();
  let offset = 0.1;
  for (const symbol of activeScenario.morseCode) {
    const dur = symbol === "." ? 0.11 : 0.30;
    playTone(680, dur, "sine", 0.1, offset);
    offset += dur + 0.12;
  }
}

const narrationAudio = new Audio();
narrationAudio.preload = "auto";

function stopAllNarration() {
  narrationAudio.pause();
  narrationAudio.currentTime = 0;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function speakPortugueseText(text, pitch = 0.85, rate = 0.94) {
  if (!audioEnabled) return;
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "pt-BR";
  utter.pitch = pitch;
  utter.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const ptVoice = voices.find((v) => v.lang && v.lang.toLowerCase().includes("pt"));
  if (ptVoice) utter.voice = ptVoice;
  window.speechSynthesis.speak(utter);
}

if ("speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

document.getElementById("btn-audio").onclick = () => {
  audioEnabled = !audioEnabled;
  narrationAudio.muted = !audioEnabled;
  document.getElementById("ending-video").muted = !audioEnabled;
  if (!audioEnabled) stopAllNarration();
  document.getElementById("btn-audio").textContent = audioEnabled ? "🔊 Som: ON" : "🔇 Som: OFF";
};

// =========================================================================
// 3. ASSETS EXTERNOS, VÍDEOS FINAIS & CARTINHAS DE FINAL BOM / FINAL RUIM
// =========================================================================
const EXTERNAL_MEDIA = {
  videos: [null, null, null],
  audioUrl: null,
  goodEndingVideo: null,
  goodEndingAudioUrl: null,
  defeatVideo: null,
  defeatAudioUrl: null,
  subtitles: [
    { start: 0.0, end: 4.62, text: "O frio desse concreto... parece que entrou nos meus ossos." },
    { start: 4.62, end: 10.50, text: "Eu não me lembro como vim parar aqui embaixo... nem há quanto tempo essas paredes de aço estão seladas." },
    { start: 10.50, end: 15.96, text: "Só sei que a porta blindada não cede... e o ar fica mais pesado a cada minuto." },
    { start: 15.96, end: 22.26, text: "Meu jaleco está coberto de fuligem, minhas mãos tremem... mas a Máquina de Enigma na sala ao lado ainda responde." },
    { start: 22.26, end: 28.56, text: "Alguém deixou versos cifrados entre os arquivos da biblioteca e nas ondas curtas daquele rádio velho." },
    { start: 28.56, end: 33.60, text: "Ou talvez... talvez tenha sido eu mesmo, antes de apagar a própria memória." },
    { start: 33.60, end: 37.38, text: "Tenho trinta dias antes que o oxigênio acabe." },
    { start: 37.38, end: 42.00, text: "Preciso decifrar o código... antes que a escuridão deste bunker leve o que resta da minha sanidade." }
  ]
};

function getEndingLetterData(type) {
  if (type === "good") {
    const recipient = state.identityUnlocked ? "Dr. Giras" : "Sujeito #04";
    const paragraphs = [
      `Se você está lendo esta carta sob a luz dos refletores, ${recipient}, então o impossível aconteceu.`,
      "Nenhum outro pesquisador submetido ao isolamento do Subsolo 04 conseguiu decifrar os versos do Vigia, alinhar os três rotores e atravessar a Porta Blindada antes do trigésimo dia.",
      "Você achou que era um prisioneiro sem memória, mas o bunker era apenas a primeira câmara de seleção. Os jalecos brancos que você viu ao cruzar o aço não vieram resgatá-lo — vieram testemunhar o despertar do único sobrevivente apto para a Fase Dois.",
      "Guarde seu diário. O verdadeiro experimento começa agora."
    ];
    return {
      seal: "✉️ CARTA DO LABORATÓRIO — SETOR DE OBSERVAÇÃO ÔMEGA (FINAL BOM)",
      signature: "— Diretoria do Projeto Giroto • Protocolo Ômega (CONTINUA...)",
      paragraphs,
      fullNarration: paragraphs.join(" ") + " Assinado: Diretoria do Projeto Giroto. Continua."
    };
  } else {
    const paragraphs = [
      "Trigésimo dia. A chama da lanterna finalmente cedeu ao ar pesado deste corredor, e minhas mãos já não têm forças para girar os cilindros de latão.",
      "Deixo estas últimas linhas rabiscadas no verso do meu diário para quem quer que abra esta escotilha depois de mim: os versos nas paredes não eram apenas um enigma — eram um aviso.",
      "O tempo venceu o meu fôlego, os rotores permaneceram mudos e o bunker guardará para sempre o meu nome nas sombras.",
      "Se você encontrar O Códice do Vigia... não durma tempo demais. Não cometa o mesmo erro que eu."
    ];
    return {
      seal: "🕯️ ÚLTIMA CARTA ENCONTRADA JUNTO À PORTA SELADA (FINAL RUIM)",
      signature: `— Último Registro de ${state.operatorName} • Dia 30/30`,
      paragraphs,
      fullNarration: paragraphs.join(" ") + " Protocolo encerrado. Silêncio absoluto."
    };
  }
}

function testMediaElement(url, kind) {
  return new Promise((resolve) => {
    if (kind === "image") {
      const img = new Image();
      img.onload = () => resolve(url);
      img.onerror = () => resolve(null);
      img.src = url;
    } else if (kind === "audio") {
      const a = document.createElement("audio");
      a.preload = "metadata";
      a.onloadedmetadata = () => resolve(url);
      a.onerror = () => resolve(null);
      a.src = url;
    } else if (kind === "video") {
      const v = document.createElement("video");
      v.preload = "metadata";
      v.onloadedmetadata = () => resolve(url);
      v.onerror = () => resolve(null);
      v.src = url;
    } else {
      resolve(null);
    }
  });
}

async function probeFirstValidAsset(candidates, kind) {
  for (const url of candidates) {
    const valid = await testMediaElement(url, kind);
    if (valid) return valid;
  }
  return null;
}

function updateVideoStatusLabels() {
  const goodEl = document.getElementById("status-good-video");
  const defeatEl = document.getElementById("status-defeat-video");
  if (goodEl) {
    goodEl.textContent = EXTERNAL_MEDIA.goodEndingVideo
      ? "✔ Vídeo de Final Bom vinculado + Narração da Cartinha pronta!"
      : "⚠ Vídeo ./assets/final_bom.mp4 não detectado (usando animação + Narração da Cartinha)";
    goodEl.style.color = EXTERNAL_MEDIA.goodEndingVideo ? PALETTE.green : PALETTE.amber;
  }
  if (defeatEl) {
    defeatEl.textContent = EXTERNAL_MEDIA.defeatVideo
      ? "✔ Vídeo de Final Ruim vinculado + Narração da Cartinha pronta!"
      : "⚠ Vídeo ./assets/derrota_30_dias.mp4 não detectado (usando animação + Narração da Cartinha)";
    defeatEl.style.color = EXTERNAL_MEDIA.defeatVideo ? PALETTE.green : PALETTE.amber;
  }
}

async function autoDiscoverAssets() {
  const prefixes = ["./assets/", "./"];
  const sceneBases = [
    ["Scientist_sitting_up_on_bed_e05ff3b1.mp4", "cena1.mp4"],
    ["Scientist_holding_lantern_in_bunker_96fb8f05.mp4", "cena2.mp4"],
    ["Scientist_pounding_on_steel_door_b3a31422.mp4", "cena3.mp4"]
  ];

  for (let i = 0; i < 3; i++) {
    const list = [];
    for (const p of prefixes) for (const f of sceneBases[i]) list.push(p + f);
    EXTERNAL_MEDIA.videos[i] = await probeFirstValidAsset(list, "video");
  }

  const audioNames = [
    "ElevenLabs_2026-12-09T19_35_53_Elderbark – Rooted and Deep_pvc_s50_sim75_v4.mp3",
    "narracao.mp3"
  ];
  const audioCandidates = [];
  for (const p of prefixes) for (const f of audioNames) audioCandidates.push(p + f);
  EXTERNAL_MEDIA.audioUrl = await probeFirstValidAsset(audioCandidates, "audio");

  // Vídeos Finais
  const goodCandidates = [];
  for (const p of prefixes) {
    for (const f of [
      "final_bom.mp4",
      "good_ending.mp4",
      "continua.mp4",
      "Scientist_emerging_from_bunker_c…_532fbf68.mp4",
      "Scientist_emerging_from_bunker_c..._532fbf68.mp4"
    ]) goodCandidates.push(p + f);
  }
  EXTERNAL_MEDIA.goodEndingVideo = await probeFirstValidAsset(goodCandidates, "video");

  const goodAudioCandidates = [];
  for (const p of prefixes) {
    for (const f of ["narracao_final_bom.mp3", "good_narration.mp3"]) goodAudioCandidates.push(p + f);
  }
  EXTERNAL_MEDIA.goodEndingAudioUrl = await probeFirstValidAsset(goodAudioCandidates, "audio");

  const defeatCandidates = [];
  for (const p of prefixes) {
    for (const f of [
      "derrota_30_dias.mp4",
      "final_derrota.mp4",
      "defeat.mp4",
      "Weary_scientist_sits_in_bunker_88ebdf0d.mp4"
    ]) defeatCandidates.push(p + f);
  }
  EXTERNAL_MEDIA.defeatVideo = await probeFirstValidAsset(defeatCandidates, "video");

  const defeatAudioCandidates = [];
  for (const p of prefixes) {
    for (const f of ["narracao_derrota.mp3", "defeat_narration.mp3"]) defeatAudioCandidates.push(p + f);
  }
  EXTERNAL_MEDIA.defeatAudioUrl = await probeFirstValidAsset(defeatAudioCandidates, "audio");

  updateVideoStatusLabels();
}

// Vinculação manual via <input type="file">
document.getElementById("input-good-video").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    EXTERNAL_MEDIA.goodEndingVideo = URL.createObjectURL(file);
    updateVideoStatusLabels();
    playTone(520, 0.12, "triangle", 0.08);
  }
});

document.getElementById("input-good-audio").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    EXTERNAL_MEDIA.goodEndingAudioUrl = URL.createObjectURL(file);
    updateVideoStatusLabels();
    playTone(560, 0.12, "triangle", 0.08);
  }
});

document.getElementById("input-defeat-video").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    EXTERNAL_MEDIA.defeatVideo = URL.createObjectURL(file);
    updateVideoStatusLabels();
    playTone(220, 0.16, "sawtooth", 0.08);
  }
});

document.getElementById("input-defeat-audio").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    EXTERNAL_MEDIA.defeatAudioUrl = URL.createObjectURL(file);
    updateVideoStatusLabels();
    playTone(240, 0.16, "sawtooth", 0.08);
  }
});

function openVideosModal() {
  state.phase = "modal";
  updateVideoStatusLabels();
  document.getElementById("modal-videos").classList.remove("hidden");
}

document.getElementById("btn-open-video-setup").onclick = openVideosModal;
document.getElementById("btn-videos-hud").onclick = () => {
  if (state.phase === "play") openVideosModal();
};

// =========================================================================
// 4. PIXEL ART 16x16 EMBUTIDA (TILES & SPRITES)
// =========================================================================
const spriteBank = {};

function makeTile16(drawFn) {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 16;
  const cx = c.getContext("2d");
  drawFn(cx);
  return c;
}

function buildHighDefTiles() {
  spriteBank.floorClean = makeTile16((c) => {
    c.fillStyle = PALETTE.slateDark;
    c.fillRect(0, 0, 16, 16);
    c.fillStyle = PALETTE.void;
    c.fillRect(0, 0, 16, 1);
    c.fillRect(0, 0, 1, 16);
    c.fillStyle = PALETTE.slateMid;
    c.fillRect(1, 1, 14, 1);
    c.fillRect(1, 1, 1, 14);
    c.fillStyle = PALETTE.parchmentDim;
    c.fillRect(2, 2, 1, 1);
    c.fillRect(13, 13, 1, 1);
  });

  spriteBank.floorCrack = makeTile16((c) => {
    c.drawImage(spriteBank.floorClean, 0, 0);
    c.fillStyle = PALETTE.void;
    c.fillRect(6, 4, 2, 1);
    c.fillRect(7, 5, 1, 3);
    c.fillRect(8, 7, 3, 1);
    c.fillRect(10, 8, 1, 3);
    c.fillStyle = PALETTE.slateMid;
    c.fillRect(5, 4, 1, 2);
    c.fillRect(11, 9, 1, 2);
  });

  spriteBank.floorPaving = makeTile16((c) => {
    c.fillStyle = PALETTE.rustWood;
    c.fillRect(0, 0, 16, 16);
    c.fillStyle = PALETTE.slateMid;
    c.fillRect(1, 1, 14, 14);
    c.fillStyle = PALETTE.parchmentDim;
    c.fillRect(3, 2, 10, 12);
    c.fillRect(2, 3, 12, 10);
    c.fillStyle = PALETTE.slateDark;
    c.fillRect(4, 4, 8, 8);
    c.fillStyle = PALETTE.void;
    c.fillRect(3, 3, 2, 2);
    c.fillRect(11, 3, 2, 2);
    c.fillRect(3, 11, 2, 2);
    c.fillRect(11, 11, 2, 2);
  });

  spriteBank.wallNormal = makeTile16((c) => {
    c.fillStyle = PALETTE.brickDark;
    c.fillRect(0, 0, 16, 16);
    c.fillStyle = PALETTE.void;
    c.fillRect(0, 4, 16, 1);
    c.fillRect(0, 9, 16, 1);
    c.fillRect(0, 14, 16, 2);
    c.fillRect(5, 0, 1, 4);
    c.fillRect(12, 0, 1, 4);
    c.fillRect(2, 5, 1, 4);
    c.fillRect(9, 5, 1, 4);
    c.fillRect(6, 10, 1, 4);
    c.fillStyle = PALETTE.brickLight;
    c.fillRect(0, 0, 5, 1);
    c.fillRect(6, 0, 6, 1);
    c.fillRect(3, 5, 6, 1);
    c.fillRect(0, 10, 6, 1);
    c.fillRect(7, 10, 9, 1);
  });

  spriteBank.wallPipe = makeTile16((c) => {
    c.drawImage(spriteBank.wallNormal, 0, 0);
    c.fillStyle = PALETTE.void;
    c.fillRect(10, 0, 5, 16);
    c.fillStyle = PALETTE.rustWood;
    c.fillRect(11, 0, 3, 16);
    c.fillStyle = PALETTE.amber;
    c.fillRect(12, 0, 1, 16);
    c.fillStyle = PALETTE.brickLight;
    c.fillRect(10, 6, 5, 2);
  });

  spriteBank.wallStone = makeTile16((c) => {
    c.fillStyle = PALETTE.oliveWall;
    c.fillRect(0, 0, 16, 16);
    c.fillStyle = PALETTE.oliveDark;
    c.fillRect(0, 0, 16, 2);
    c.fillRect(0, 14, 16, 2);
    c.fillRect(0, 0, 2, 16);
    c.fillRect(14, 0, 2, 16);
    c.fillStyle = PALETTE.amber;
    c.fillRect(2, 2, 2, 2);
    c.fillRect(12, 2, 2, 2);
    c.fillRect(2, 12, 2, 2);
    c.fillRect(12, 12, 2, 2);
    c.fillStyle = PALETTE.void;
    c.fillRect(5, 5, 6, 6);
    c.fillStyle = PALETTE.parchmentBright;
    c.fillRect(6, 6, 4, 4);
  });
}

buildHighDefTiles();
autoDiscoverAssets();

// =========================================================================
// 5. MAPA DO BUNKER (30 x 17 TILES) & OBJETOS INTERATIVOS
// =========================================================================
const MAP_W = 30;
const MAP_H = 17;
const TILE_SIZE = 16;

const LEVEL_MAP = [
  [3,1,1,2,1,1,1,1,1,1,3,1,1,2,1,1,1,1,1,3,1,1,2,1,1,1,1,1,1,3],
  [1,0,0,0,0,4,0,0,0,0,1,0,5,5,5,5,5,5,0,1,0,0,0,0,0,0,0,0,0,1],
  [2,0,0,0,0,0,0,0,0,0,1,0,5,0,0,0,0,5,0,2,0,0,0,0,0,0,0,0,0,1],
  [1,0,4,0,0,0,0,0,0,0,1,0,5,0,0,0,0,5,0,1,0,0,0,0,5,5,5,0,0,3],
  [1,0,0,0,0,0,0,0,0,0,0,0,5,0,0,0,0,5,0,0,0,0,0,0,5,5,5,0,0,3],
  [1,0,0,0,0,0,0,0,0,0,0,0,5,5,5,5,5,5,0,0,0,0,0,0,5,5,5,0,0,3],
  [1,0,0,0,0,0,0,4,0,0,1,0,0,0,4,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1,1,2,1,1,1,1,1,1,3],
  [2,0,0,0,0,0,0,0,0,0,2,0,0,4,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,5,5,5,0,5,5,5,0,1,0,0,0,0,0,4,0,0,1,0,0,4,0,0,0,0,0,0,1],
  [1,0,5,5,5,0,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,5,0,0,1],
  [1,0,5,5,5,0,5,5,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,5,0,0,1],
  [1,0,0,4,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,4,0,0,0,1,0,0,0,4,0,0,0,0,1,0,0,0,4,0,0,0,0,0,1],
  [2,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,1],
  [3,1,2,1,1,1,2,1,1,1,3,1,1,2,1,1,1,1,1,3,1,1,2,1,1,1,1,1,1,3],
  [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3]
];

const OBJECTS = [
  { id: "bed", name: "Cama de Ferro", x: 32, y: 24, w: 16, h: 32, solid: true, type: "bed" },
  { id: "nightstand", name: "Diário do Operador", x: 56, y: 26, w: 14, h: 14, solid: true, type: "diary" },
  { id: "library1", name: "Estante da Biblioteca", x: 32, y: 141, w: 46, h: 14, solid: true, type: "library" },
  { id: "library2", name: "Arquivos de Criptografia", x: 96, y: 141, w: 46, h: 14, solid: true, type: "library" },
  { id: "codex_pedestal", name: "O Códice do Vigia (Livro)", x: 224, y: 176, w: 16, h: 14, solid: true, type: "codex_pickup" },
  { id: "radio", name: "Receptor de Ondas Curtas", x: 195, y: 26, w: 16, h: 14, solid: true, type: "radio" },
  { id: "enigma", name: "Máquina de Enigma", x: 227, y: 26, w: 32, h: 14, solid: true, type: "enigma" },
  { id: "meddesk", name: "Ficha Médica & Crachá", x: 344, y: 132, w: 32, h: 14, solid: true, type: "meddesk" },
  { id: "identitysafe", name: "Cofre de Identidade", x: 404, y: 164, w: 24, h: 24, solid: true, type: "identity" },
  { id: "door", name: "Porta Blindada", x: 462, y: 56, w: 18, h: 32, solid: true, type: "door" }
];

const dustParticles = Array.from({ length: 34 }, () => ({
  x: Math.random() * 480,
  y: Math.random() * 256,
  vx: (Math.random() - 0.5) * 4,
  vy: -1 - Math.random() * 3,
  alpha: 0.2 + Math.random() * 0.5
}));

// =========================================================================
// 6. ESTADO DO JOGO & PENSAMENTOS INTRUSIVOS
// =========================================================================
const CAMERA_MODES = [
  { name: "Geral", zoom: 1.0 },
  { name: "Close-Up", zoom: 1.85 },
  { name: "Macro", zoom: 2.8 }
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const state = {
  phase: "title", // title | cinematic | play | modal | ending_cinematic | ended
  day: 1,
  maxDays: 30,
  sleepCount: 0,
  cipherShiftedOnSleep: false,
  previousFrequency: null,
  timeLeft: 900,
  sanity: 100,
  doorUnlocked: false,
  identityUnlocked: false,
  hasCodex: false,
  operatorName: "OPERADOR",
  rotors: [0, 0, 0],
  nameLetters: [0, 0, 0, 0, 0],
  activeLetterSlot: 0,
  poemStanzaLevel: 1,
  cameraIdx: 0,
  lastEndingType: "good",
  discoveredClues: { radio: false, library: false, meddesk: false },
  doubtTimer: 16,
  doubtVisibleTimer: 0,
  doubtHistory: [],
  player: {
    x: 62,
    y: 58,
    w: 12,
    h: 14,
    dir: "down",
    walkFrame: 0,
    shake: 0
  }
};

function getContextualDoubtMonologue() {
  const pool = [];
  if (state.sleepCount >= 1) {
    pool.push(
      `A frequência mudou para ${activeScenario.id} depois que eu dormi... Fui eu mesmo que alterei os rotores durante um apagão de memória?`,
      "Toda vez que fecho os olhos, os versos do meu diário parecem falar de outra chave. Não posso confiar nem na minha própria mente."
    );
  }
  if (!state.identityUnlocked) {
    pool.push(
      "Olho para minhas mãos nesse jaleco manchado de fuligem e não sei quem eu sou. Será que mereço sair daqui?",
      "E se o motivo de eu ter esquecido meu nome for algo terrível que eu fiz antes de trancar essa porta?"
    );
  } else {
    pool.push(
      "'Dr. Giras'... O crachá diz que sou eu. Mas e se eu roubei o jaleco de outro homem para não enlouquecer?"
    );
  }
  pool.push(
    "Essa caligrafia nos poemas do diário é idêntica à minha... Por que eu esconderia enigmas de mim mesmo?",
    "Talvez não exista ninguém do outro lado da Porta Blindada. Talvez o mundo lá fora já tenha acabado."
  );
  const recent = state.doubtHistory.slice(-4);
  const filtered = pool.filter((line) => !recent.includes(line));
  const candidates = filtered.length > 0 ? filtered : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  state.doubtHistory.push(chosen);
  return chosen;
}

function triggerMidGameDoubt() {
  if (state.phase !== "play") return;
  const text = getContextualDoubtMonologue();
  const box = document.getElementById("doubt-box");
  document.getElementById("doubt-speaker").textContent = `💭 DÚVIDA INTERNA — ${state.operatorName}`;
  document.getElementById("doubt-text").textContent = `"${text}"`;
  box.classList.remove("hidden");
  state.doubtVisibleTimer = 7.5;
  playDoubtWhisperSound();
}

function dismissDoubtBox() {
  document.getElementById("doubt-box").classList.add("hidden");
  state.doubtVisibleTimer = 0;
}

function cycleCameraMode() {
  state.cameraIdx = (state.cameraIdx + 1) % CAMERA_MODES.length;
  document.getElementById("btn-camera").textContent = `🔍 Câmera: ${CAMERA_MODES[state.cameraIdx].name} (C)`;
  playTone(360, 0.06, "triangle", 0.05);
}

document.getElementById("btn-camera").onclick = cycleCameraMode;

// =========================================================================
// 7. CINEMÁTICA DE ABERTURA (42s)
// =========================================================================
let cinTimer = 0;
let cinDuration = 42.0;
let cinActiveScene = -1;
let cinAnimId = null;
let cinLastTime = 0;

function startOpeningCinematic() {
  initAudio();
  document.getElementById("title-screen").classList.add("hidden");
  document.getElementById("cinematic-overlay").classList.remove("hidden");
  state.phase = "cinematic";
  cinTimer = 0;
  cinActiveScene = -1;
  cinLastTime = performance.now();

  const vid = document.getElementById("cinematic-video");
  const fbCanvas = document.getElementById("cinematic-fallback-canvas");

  if (EXTERNAL_MEDIA.audioUrl) {
    narrationAudio.src = EXTERNAL_MEDIA.audioUrl;
    narrationAudio.currentTime = 0;
    narrationAudio.onloadedmetadata = () => {
      if (narrationAudio.duration && isFinite(narrationAudio.duration)) {
        cinDuration = narrationAudio.duration;
      }
    };
    narrationAudio.play().catch(() => {});
  } else {
    playTone(52, 6.0, "sawtooth", 0.05, 0);
  }

  if (EXTERNAL_MEDIA.videos[0]) {
    vid.classList.remove("hidden");
    fbCanvas.classList.add("hidden");
  } else {
    vid.classList.add("hidden");
    fbCanvas.classList.remove("hidden");
  }

  cinAnimId = requestAnimationFrame(updateCinematicLoop);
}

function updateCinematicLoop(now) {
  if (state.phase !== "cinematic") return;
  const dt = Math.min(0.1, (now - cinLastTime) / 1000);
  cinLastTime = now;

  if (EXTERNAL_MEDIA.audioUrl && !narrationAudio.paused) {
    cinTimer = narrationAudio.currentTime;
  } else {
    cinTimer += dt;
  }

  const progress = Math.min(1, cinTimer / cinDuration);
  document.getElementById("cinematic-progress-fill").style.width = `${(progress * 100).toFixed(1)}%`;

  const fmt = (s) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };
  document.getElementById("cinematic-time").textContent = `${fmt(cinTimer)} / ${fmt(cinDuration)}`;

  const subObj = EXTERNAL_MEDIA.subtitles.find((s) => cinTimer >= s.start && cinTimer <= s.end);
  document.getElementById("cinematic-subtitles").textContent = subObj ? subObj.text : "...";

  const sceneIdx = cinTimer < 15.96 ? 0 : cinTimer < 33.6 ? 1 : 2;
  if (sceneIdx !== cinActiveScene) {
    cinActiveScene = sceneIdx;
    const vid = document.getElementById("cinematic-video");
    if (EXTERNAL_MEDIA.videos[sceneIdx]) {
      vid.src = EXTERNAL_MEDIA.videos[sceneIdx];
      vid.loop = true;
      vid.play().catch(() => {});
    } else if (sceneIdx === 2) {
      playClankSound();
    }
  }

  if (!EXTERNAL_MEDIA.videos[sceneIdx]) {
    renderCinematicFallback(sceneIdx, cinTimer);
  }

  if (cinTimer >= cinDuration) {
    finishOpeningCinematic();
  } else {
    cinAnimId = requestAnimationFrame(updateCinematicLoop);
  }
}

function renderCinematicFallback(sceneIdx, t) {
  const fc = document.getElementById("cinematic-fallback-canvas");
  const fctx = fc.getContext("2d");
  fctx.imageSmoothingEnabled = false;
  fctx.fillStyle = PALETTE.void;
  fctx.fillRect(0, 0, 480, 270);

  for (let y = 0; y < 14; y++) {
    for (let x = 0; x < 30; x++) {
      const spr = y < 10 ? (x % 6 === 0 ? spriteBank.wallPipe : spriteBank.wallNormal) : spriteBank.floorClean;
      fctx.drawImage(spr, x * 16, y * 16);
    }
  }

  if (sceneIdx === 0) {
    fctx.fillStyle = PALETTE.rustWood;
    fctx.fillRect(140, 130, 120, 46);
    fctx.fillStyle = PALETTE.parchmentDim;
    fctx.fillRect(148, 122, 104, 18);
    const sitOffset = Math.min(18, t * 3);
    drawDetailedScientist(fctx, 185, 118 - sitOffset, "down", t * 2, 3);
  } else if (sceneIdx === 1) {
    const walkX = 120 + ((t - 15.96) * 14) % 220;
    drawDetailedScientist(fctx, walkX, 126, "right", t * 6, 3);
  } else {
    const shake = Math.sin(t * 38) * 3;
    fctx.fillStyle = PALETTE.brickDark;
    fctx.fillRect(320 + shake, 68, 64, 110);
    fctx.fillStyle = PALETTE.red;
    fctx.fillRect(334 + shake, 110, 10, 12);
    drawDetailedScientist(fctx, 290 + shake, 126, "right", t * 10, 3);
  }

  const lx = sceneIdx === 0 ? 200 : sceneIdx === 1 ? 140 + ((t - 15.96) * 14) % 220 : 310;
  const g = fctx.createRadialGradient(lx, 135, 18, lx, 135, 175);
  g.addColorStop(0, "rgba(201, 106, 43, 0.12)");
  g.addColorStop(0.6, "rgba(18, 17, 26, 0.55)");
  g.addColorStop(1, "rgba(18, 17, 26, 0.96)");
  fctx.fillStyle = g;
  fctx.fillRect(0, 0, 480, 270);
}

function finishOpeningCinematic() {
  if (cinAnimId) cancelAnimationFrame(cinAnimId);
  narrationAudio.pause();
  document.getElementById("cinematic-video").pause();
  document.getElementById("cinematic-overlay").classList.add("hidden");
  state.phase = "play";
  showInGameDialogue(state.operatorName, "Encontrei versos cifrados no meu Diário (J). Preciso achar 'O Códice do Vigia' neste bunker para traduzir suas metáforas e destrancar a Porta Blindada.");
}

document.getElementById("btn-play").onclick = startOpeningCinematic;
document.getElementById("btn-skip-title").onclick = () => {
  initAudio();
  document.getElementById("title-screen").classList.add("hidden");
  state.phase = "play";
};
document.getElementById("btn-skip-cinematic").onclick = finishOpeningCinematic;

// =========================================================================
// 8. CINEMÁTICA FINAL + CARTINHAS DE FINAL BOM / FINAL RUIM COM NARRAÇÃO
// =========================================================================
let endingAnimId = null;
let endingLastTime = 0;
let endingElapsed = 0;
let endingHoldDone = false;

const GOOD_ENDING_SUBS = [
  { start: 0.0, end: 1.3, text: "O aço blindado cede... uma luz ofuscante invade o corredor." },
  { start: 1.3, end: 2.3, text: "Jalecos brancos... monitores... eles estavam me observando o tempo todo!" },
  { start: 2.3, end: 3.1, text: "Estou vivo... eles nunca imaginaram que eu conseguiria sair." },
  { start: 3.1, end: 99.0, text: "CONTINUA..." }
];

const DEFEAT_ENDING_SUBS = [
  { start: 0.0, end: 1.5, text: "Trigésimo dia... o ar pesado finalmente venceu o meu fôlego." },
  { start: 1.5, end: 3.0, text: "O diário permanece mudo, e os três rotores continuam frios diante da porta selada." },
  { start: 3.0, end: 99.0, text: "A chama da lanterna se apaga... e o bunker guarda para sempre o meu nome." }
];

function startEndingCinematic(type) {
  initAudio();
  stopAllNarration();
  closeAllModals();
  dismissDoubtBox();
  document.getElementById("title-screen").classList.add("hidden");
  document.getElementById("end-screen").classList.add("hidden");
  document.getElementById("interact-banner").classList.add("hidden");

  state.phase = "ending_cinematic";
  state.lastEndingType = type;
  endingElapsed = 0;
  endingHoldDone = false;
  endingLastTime = performance.now();

  const overlay = document.getElementById("ending-cinematic-overlay");
  const vid = document.getElementById("ending-video");
  const fbCanvas = document.getElementById("ending-fallback-canvas");
  const label = document.getElementById("ending-cinematic-label");

  overlay.classList.remove("hidden");
  label.textContent = type === "good" ? "FINAL BOM — O DESPERTAR DO EXPERIMENTO" : "FINAL RUIM — SILÊNCIO NO DIA 30/30";
  label.style.color = type === "good" ? PALETTE.green : PALETTE.red;

  const videoUrl = type === "good" ? EXTERNAL_MEDIA.goodEndingVideo : EXTERNAL_MEDIA.defeatVideo;
  const externalNarrationUrl = type === "good" ? EXTERNAL_MEDIA.goodEndingAudioUrl : EXTERNAL_MEDIA.defeatAudioUrl;

  if (externalNarrationUrl) {
    narrationAudio.src = externalNarrationUrl;
    narrationAudio.currentTime = 0;
    narrationAudio.play().catch(() => {});
  } else {
    const cinematicSpeech =
      type === "good"
        ? "O aço cedeu... mas isso não é o céu da superfície. Jalecos brancos, monitores... eles estavam me observando o tempo todo. Continua."
        : "Trigésimo dia. O ar pesado finalmente venceu o meu fôlego. A chama da lanterna se apaga, e o bunker guarda para sempre o meu nome.";
    speakPortugueseText(cinematicSpeech, type === "good" ? 0.9 : 0.78, 0.95);
  }

  if (videoUrl) {
    vid.classList.remove("hidden");
    fbCanvas.classList.add("hidden");
    vid.src = videoUrl;
    vid.loop = false;
    vid.muted = !audioEnabled;
    vid.currentTime = 0;
    vid.onended = () => {
      if (!endingHoldDone) {
        endingHoldDone = true;
        setTimeout(() => {
          if (state.phase === "ending_cinematic") finishEndingCinematic();
        }, 1800);
      }
    };
    vid.play().catch(() => {});
  } else {
    vid.classList.add("hidden");
    fbCanvas.classList.remove("hidden");
    if (type === "good") {
      playTone(440, 0.2, "triangle", 0.09, 0);
      playTone(554.37, 0.25, "triangle", 0.09, 0.15);
      playTone(659.25, 0.4, "triangle", 0.1, 0.3);
    } else {
      playTone(110, 1.2, "sawtooth", 0.06, 0);
    }
  }

  endingAnimId = requestAnimationFrame(updateEndingCinematicLoop);
}

function updateEndingCinematicLoop(now) {
  if (state.phase !== "ending_cinematic") return;
  const dt = Math.min(0.1, (now - endingLastTime) / 1000);
  endingLastTime = now;

  const vid = document.getElementById("ending-video");
  const hasVideo = !vid.classList.contains("hidden");

  if (hasVideo && !vid.paused && !vid.ended) {
    endingElapsed = vid.currentTime;
    const dur = vid.duration && isFinite(vid.duration) ? vid.duration : 4.0;
    document.getElementById("ending-progress-fill").style.width = `${Math.min(100, (endingElapsed / dur) * 100).toFixed(1)}%`;
  } else if (!hasVideo) {
    endingElapsed += dt;
    const fallbackDur = 6.5;
    document.getElementById("ending-progress-fill").style.width = `${Math.min(100, (endingElapsed / fallbackDur) * 100).toFixed(1)}%`;
    renderEndingFallback(state.lastEndingType, endingElapsed);
    if (endingElapsed >= fallbackDur) {
      finishEndingCinematic();
      return;
    }
  }

  const subs = state.lastEndingType === "good" ? GOOD_ENDING_SUBS : DEFEAT_ENDING_SUBS;
  const curSub = subs.find((s) => endingElapsed >= s.start && endingElapsed < s.end);
  document.getElementById("ending-subtitles").textContent = curSub ? curSub.text : "...";

  endingAnimId = requestAnimationFrame(updateEndingCinematicLoop);
}

function renderEndingFallback(type, t) {
  const fc = document.getElementById("ending-fallback-canvas");
  const fctx = fc.getContext("2d");
  fctx.imageSmoothingEnabled = false;

  if (type === "good") {
    if (t >= 4.5) {
      fctx.fillStyle = "#000";
      fctx.fillRect(0, 0, 480, 270);
      fctx.font = "bold 34px monospace";
      fctx.fillStyle = PALETTE.amber;
      fctx.textAlign = "center";
      fctx.fillText("CONTINUA", 240, 142);
      fctx.textAlign = "left";
      return;
    }
    fctx.fillStyle = "#1c2430";
    fctx.fillRect(0, 0, 480, 270);
    fctx.fillStyle = "#2b3748";
    fctx.fillRect(0, 150, 480, 120);
    fctx.fillStyle = "#e8f8ff";
    fctx.fillRect(195, 45, 90, 110);
    fctx.fillStyle = PALETTE.green;
    fctx.fillRect(225, 32, 30, 8);
    for (const sx of [65, 125, 345, 405]) {
      fctx.fillStyle = "#f5f0e6";
      fctx.fillRect(sx, 118, 16, 34);
      fctx.fillStyle = PALETTE.skin;
      fctx.fillRect(sx + 3, 106, 10, 11);
    }
    drawDetailedScientist(fctx, 224, 118, "down", t * 4, 2);
  } else {
    fctx.fillStyle = PALETTE.void;
    fctx.fillRect(0, 0, 480, 270);
    for (let y = 0; y < 14; y++) {
      for (let x = 0; x < 30; x++) {
        fctx.drawImage(y < 10 ? spriteBank.wallNormal : spriteBank.floorCrack, x * 16, y * 16);
      }
    }
    fctx.fillStyle = PALETTE.brickDark;
    fctx.fillRect(290, 52, 74, 112);
    fctx.fillStyle = PALETTE.red;
    fctx.fillRect(306, 86, 12, 12);
    drawDetailedScientist(fctx, 256, 124, "down", 0, 2.2);

    const fade = Math.max(0.05, 1 - t / 5.5);
    const g = fctx.createRadialGradient(175, 152, 4, 175, 152, 130 * fade);
    g.addColorStop(0, `rgba(224, 122, 53, ${0.45 * fade})`);
    g.addColorStop(1, "rgba(18, 17, 26, 0.98)");
    fctx.fillStyle = g;
    fctx.fillRect(0, 0, 480, 270);
  }
}

function finishEndingCinematic() {
  if (endingAnimId) cancelAnimationFrame(endingAnimId);
  stopAllNarration();
  const vid = document.getElementById("ending-video");
  vid.pause();
  document.getElementById("ending-cinematic-overlay").classList.add("hidden");
  showEndDossierScreen(state.lastEndingType);
}

function narrateCurrentEndingLetter() {
  stopAllNarration();
  const type = state.lastEndingType;
  const letter = getEndingLetterData(type);
  const externalUrl = type === "good" ? EXTERNAL_MEDIA.goodEndingAudioUrl : EXTERNAL_MEDIA.defeatAudioUrl;

  if (externalUrl) {
    narrationAudio.src = externalUrl;
    narrationAudio.currentTime = 0;
    narrationAudio.play().catch(() => {
      speakPortugueseText(letter.fullNarration, type === "good" ? 0.92 : 0.78, 0.92);
    });
  } else {
    speakPortugueseText(letter.fullNarration, type === "good" ? 0.92 : 0.78, 0.92);
  }
}

function showEndDossierScreen(type) {
  state.phase = "ended";
  const cluesCount =
    (state.discoveredClues.radio ? 1 : 0) +
    (state.discoveredClues.library ? 1 : 0) +
    (state.discoveredClues.meddesk ? 1 : 0) +
    (state.hasCodex ? 1 : 0);

  const badge = document.getElementById("end-badge");
  const title = document.getElementById("end-title");
  const card = document.getElementById("ending-letter-card");
  const seal = document.getElementById("letter-seal");
  const body = document.getElementById("letter-body");
  const signature = document.getElementById("letter-signature");
  const dossier = document.getElementById("end-dossier");

  const letter = getEndingLetterData(type);

  if (type === "good") {
    badge.textContent = "FINAL BOM — ESCOTILHA ABERTA (CONTINUA...)";
    badge.style.color = PALETTE.green;
    badge.style.borderColor = PALETTE.green;
    title.textContent = state.identityUnlocked ? "DR. GIRAS — O DESPERTAR" : "FUGA DO SUBSOLO";
    card.classList.remove("defeat-card");
  } else {
    badge.textContent = "FINAL RUIM — DIA 30/30 — SILÊNCIO NO BUNKER";
    badge.style.color = PALETTE.red;
    badge.style.borderColor = PALETTE.red;
    title.textContent = "PROTOCOLO ENCERRADO";
    card.classList.add("defeat-card");
  }

  seal.textContent = letter.seal;
  body.innerHTML = letter.paragraphs.map((p) => `<p>${p}</p>`).join("");
  signature.textContent = letter.signature;

  dossier.innerHTML = `
    <div class="dossier-item"><span>CICLO FINAL</span><strong>DIA ${String(state.day).padStart(2, "0")}/30</strong></div>
    <div class="dossier-item"><span>PISTAS &amp; CÓDICE</span><strong>${cluesCount}/4 COLETADOS</strong></div>
    <div class="dossier-item"><span>FREQUÊNCIA ATIVA</span><strong>${activeScenario.id} (${activeScenario.rotors.join("-")})</strong></div>
    <div class="dossier-item"><span>IDENTIDADE</span><strong>${state.identityUnlocked ? "DR. GIRAS" : "DESCONHECIDA"}</strong></div>
    <div class="dossier-item"><span>O CÓDICE DO VIGIA</span><strong>${state.hasCodex ? "ENCONTRADO" : "NÃO ENCONTRADO"}</strong></div>
    <div class="dossier-item"><span>SANIDADE FINAL</span><strong>${Math.ceil(state.sanity)}%</strong></div>
  `;

  const screen = document.getElementById("end-screen");
  screen.scrollTop = 0;
  screen.classList.remove("hidden");

  // Inicia automaticamente a narração da cartinha final
  narrateCurrentEndingLetter();
}

function previewEnding(type) {
  startEndingCinematic(type);
}

document.getElementById("btn-skip-ending").onclick = finishEndingCinematic;
document.getElementById("btn-replay-ending").onclick = () => startEndingCinematic(state.lastEndingType);

// =========================================================================
// 9. CONTROLES, POEMAS NO DIÁRIO & LEITOR LADO A LADO (O CÓDICE DO VIGIA)
// =========================================================================
const keys = {};
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;

  if (state.phase === "modal" && !document.getElementById("modal-identity").classList.contains("hidden")) {
    if (e.key === "Escape") { closeAllModals(); return; }
    if (e.key === "Enter") { verifyIdentityName(); return; }
    if (e.key === "ArrowRight") { selectLetterSlot((state.activeLetterSlot + 1) % 5); return; }
    if (e.key === "ArrowLeft") { selectLetterSlot((state.activeLetterSlot + 4) % 5); return; }
    if (e.key === "ArrowUp") { stepLetter(state.activeLetterSlot, 1); return; }
    if (e.key === "ArrowDown") { stepLetter(state.activeLetterSlot, -1); return; }
    const upper = e.key.toUpperCase();
    if (upper.length === 1 && ALPHABET.includes(upper)) {
      state.nameLetters[state.activeLetterSlot] = ALPHABET.indexOf(upper);
      playTone(300 + state.activeLetterSlot * 40, 0.06, "square", 0.06);
      updateLetterDisplay();
      if (state.activeLetterSlot < 4) selectLetterSlot(state.activeLetterSlot + 1);
      return;
    }
  }

  if (e.key === "Escape") {
    if (state.phase === "cinematic") finishOpeningCinematic();
    else if (state.phase === "ending_cinematic") finishEndingCinematic();
    else closeAllModals();
  }
  if ((k === "j" || e.key === "Tab") && state.phase === "play") {
    e.preventDefault();
    openDiaryModal();
  }
  if (k === "l" && state.phase === "play" && state.hasCodex) {
    e.preventDefault();
    openCodexModal();
  }
  if (k === "c" && state.phase === "play") {
    cycleCameraMode();
  }
  if ((k === "e" || e.key === " ") && state.phase === "play") {
    e.preventDefault();
    if (!document.getElementById("dialogue-box").classList.contains("hidden")) {
      document.getElementById("dialogue-box").classList.add("hidden");
    } else if (getNearestObject()) {
      interactNearest();
    } else if (!document.getElementById("doubt-box").classList.contains("hidden")) {
      dismissDoubtBox();
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

function showInGameDialogue(speaker, text) {
  dismissDoubtBox();
  const box = document.getElementById("dialogue-box");
  box.classList.remove("hidden");
  document.getElementById("dialogue-speaker").textContent = speaker;
  document.getElementById("dialogue-text").textContent = text;
}

document.getElementById("btn-dialogue-close").onclick = () => {
  document.getElementById("dialogue-box").classList.add("hidden");
};

function rectDistance(ax, ay, aw, ah, bx, by, bw, bh) {
  const dx = Math.max(0, bx - (ax + aw), ax - (bx + bw));
  const dy = Math.max(0, by - (ay + ah), ay - (by + bh));
  return Math.hypot(dx, dy);
}

function getNearestObject() {
  let best = null;
  let bestDist = 14;
  const p = state.player;
  for (const obj of OBJECTS) {
    if (obj.type === "codex_pickup" && state.hasCodex) continue;
    const d = rectDistance(p.x, p.y, p.w, p.h, obj.x, obj.y, obj.w, obj.h);
    if (d <= bestDist) {
      bestDist = d;
      best = obj;
    }
  }
  return best;
}

function interactNearest() {
  const obj = getNearestObject();
  if (!obj) return;
  playTone(320, 0.08, "square", 0.05);

  if (obj.type === "diary") openDiaryModal();
  else if (obj.type === "library") openLibraryModal();
  else if (obj.type === "codex_pickup") pickupCodexBook();
  else if (obj.type === "radio") openRadioModal();
  else if (obj.type === "enigma") openEnigmaModal();
  else if (obj.type === "meddesk") openMedDeskModal();
  else if (obj.type === "identity") openIdentityModal();
  else if (obj.type === "bed") openBedModal();
  else if (obj.type === "door") handleDoorInteraction();
}

function closeAllModals() {
  document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
  if (state.phase === "modal") state.phase = "play";
}

function pickupCodexBook() {
  state.hasCodex = true;
  document.getElementById("btn-codex").classList.remove("hidden");
  playTone(440, 0.12, "triangle", 0.09, 0);
  playTone(587.33, 0.2, "triangle", 0.09, 0.1);
  showInGameDialogue(
    "O CÓDICE DO VIGIA ADQUIRIDO!",
    "Você recolheu o antigo tratado encadernado em couro! Pressione [L] a qualquer momento para abrir O Códice do Vigia lado a lado com os poemas do seu Diário."
  );
}

document.getElementById("btn-codex").onclick = () => {
  if (state.phase === "play" && state.hasCodex) openCodexModal();
};

let currentCodexPage = "metaphors";
function openCodexModal() {
  state.phase = "modal";
  document.getElementById("modal-codex").classList.remove("hidden");
  renderCodexLeftPane();
  renderCodexRightPane();
}

function switchCodexPage(page, btn) {
  currentCodexPage = page;
  document.querySelectorAll("#modal-codex .tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderCodexRightPane();
}

function renderCodexLeftPane() {
  const left = document.getElementById("codex-left-pane");
  left.innerHTML = `
    <p><strong>Frequência Ativa:</strong> <span style="color:var(--amber-soft);">${activeScenario.id}</span> | <strong>Sinal:</strong> ${state.discoveredClues.radio ? activeScenario.morseCode : "???"} | <strong>Runas:</strong> ${state.discoveredClues.library ? activeScenario.cipherText : "???"}</p>
    <div class="poem-stanza"><strong>ESTROFE I — O PULSO DO FIO</strong>"${activeScenario.poem1}"</div>
    <div class="poem-stanza"><strong>ESTROFE II — A RODA DAS SOMBRAS</strong>"${activeScenario.poem2}"</div>
    <div class="poem-stanza"><strong>ESTROFE III — OS TRÊS PESOS</strong>"${activeScenario.poem3}"</div>
    <div class="poem-stanza"><strong>ESTROFE IV — A FLOR DO VIGIA (NOME)</strong>"${IDENTITY_POEM}"</div>
  `;
}

function renderCodexRightPane() {
  const right = document.getElementById("codex-right-pane");
  if (currentCodexPage === "metaphors") {
    right.innerHTML = `
      <p><strong>TRATADO HERMÉTICO DO VIGIA:</strong></p>
      <ul>
        <li><strong>A Língua do Fio (Sinais de 1837):</strong> Os pontos (<code>.</code>) e traços (<code>-</code>) emitidos pelo receptor pertencem ao antigo código telegráfico criado no século XIX para transmitir algarismos e letras à distância.</li>
        <li><strong>Os Dois Ventos:</strong> O <em>Poente</em> arrasta a letra para trás no alfabeto (<code>-N</code>); o <em>Levante</em> a empurra adiante (<code>+N</code>).</li>
        <li><strong>A Lei do Pêndulo:</strong> Em toda tríade cifrada, a <strong>1ª e a 3ª letras</strong> obedecem ao <em>Poente</em>, enquanto a <strong>2ª letra</strong> obedece ao <em>Levante</em>.</li>
        <li><strong>Flor Heliotrópica:</strong> Espécie botânica que gira a corola acompanhando o curso solar.</li>
      </ul>
    `;
  } else if (currentCodexPage === "morse_caesar") {
    right.innerHTML = `
      <p><strong>TÁBUA DE PONTOS &amp; TRAÇOS (ALGARISMOS):</strong></p>
      <div class="grid-2" style="margin-bottom:10px;">
        <div>...-- = 3</div><div>----. = 9</div>
        <div>.---- = 1</div><div>-.... = 6</div>
        <div>....- = 4</div><div>----- = 0</div>
        <div>..--- = 2</div><div>--... = 7</div>
        <div>..... = 5</div><div>---.. = 8</div>
      </div>
      <p><strong>RODA DAS VINTE E SEIS CASAS:</strong></p>
      <p style="font-family:var(--font-mono); color:var(--amber-soft); letter-spacing:1.4px; line-height:1.6;">
        A B C D E F G H I J K L M<br>
        N O P Q R S T U V W X Y Z
      </p>
      <p style="font-size:11px; color:var(--parchment-dim);"><em>Nota: A primeira linha encerra na 13ª casa; a segunda inicia na 14ª.</em></p>
    `;
  } else {
    right.innerHTML = `
      <p><strong>OS DOZE SELOS &amp; SEUS PESOS:</strong></p>
      <ul style="font-size:12px; line-height:1.45;">
        <li><strong>Selo do Candeeiro</strong> (ilumina a vigília) = <strong>3</strong></li>
        <li><strong>Selo do Corvo</strong> (mensageiro do breu) = <strong>9</strong></li>
        <li><strong>Selo da Urna</strong> (guarda as cinzas) = <strong>8</strong></li>
        <li><strong>Selo do Zênite</strong> (topo da abóbada) = <strong>1</strong></li>
        <li><strong>Selo da Serpente</strong> (rasteja sem pés) = <strong>7</strong></li>
        <li><strong>Selo do Olho</strong> (vigia sem pálpebras) = <strong>2</strong></li>
        <li><strong>Selo do Ferro</strong> (temperado na bigorna) = <strong>5</strong></li>
        <li><strong>Selo da Íris</strong> (espelho da pupila) = <strong>0</strong></li>
        <li><strong>Selo da Mão</strong> (moldou o abrigo) = <strong>4</strong></li>
        <li><strong>Selo da Âncora</strong> (morde a areia do mar) = <strong>6</strong></li>
        <li><strong>Selo da Ampulheta</strong> (mede a areia seca) = <strong>2</strong></li>
        <li><strong>Selo da Chave</strong> (falso presságio) = <strong>9</strong></li>
      </ul>
    `;
  }
}

let currentDiaryTab = "notes";
function openDiaryModal() {
  state.phase = "modal";
  document.getElementById("diary-modal-title").textContent = state.identityUnlocked
    ? "📜 DIÁRIO DE DR. GIRAS"
    : "📜 DIÁRIO DO OPERADOR";
  document.getElementById("modal-diary").classList.remove("hidden");

  const codexBtn = document.getElementById("btn-open-codex-from-diary");
  const statusEl = document.getElementById("diary-codex-status");
  if (state.hasCodex) {
    codexBtn.classList.remove("hidden");
    statusEl.textContent = "O Códice do Vigia está em sua posse.";
  } else {
    codexBtn.classList.add("hidden");
    statusEl.textContent = "Procure 'O Códice do Vigia' no corredor sul-central para decifrar os versos.";
  }

  renderDiaryTab();
}

function switchDiaryTab(tab, btn) {
  currentDiaryTab = tab;
  document.querySelectorAll("#modal-diary .tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderDiaryTab();
}

function advancePoemStanza() {
  if (state.poemStanzaLevel < 4) {
    state.poemStanzaLevel++;
    playTone(440, 0.14, "triangle", 0.08);
    renderDiaryTab();
  }
}

function renderDiaryTab() {
  const box = document.getElementById("diary-content");
  const poemBtn = document.getElementById("btn-unlock-poem");
  poemBtn.classList.add("hidden");

  if (currentDiaryTab === "notes") {
    const shiftWarning = state.cipherShiftedOnSleep
      ? `<div class="alert-shift-banner">⚠️ <strong>ALTERAÇÃO DE CICLO:</strong> Enquanto você dormia, a frequência mudou de <strong>${state.previousFrequency}</strong> para <strong>${activeScenario.id}</strong>.</div>`
      : "";

    box.innerHTML = `
      ${shiftWarning}
      <p><strong>Ciclo Atual:</strong> Dia ${String(state.day).padStart(2, "0")}/30 — Frequência Ativa: <span style="color:var(--amber-soft); font-weight:bold;">${activeScenario.id}</span></p>
      <hr style="border-color:var(--brick-light);">
      <p>🪪 <strong>Identidade:</strong> ${
        state.identityUnlocked
          ? `<span style="color:var(--safe-green); font-weight:bold;">DR. GIRAS (Memória Restaurada!)</span>`
          : state.discoveredClues.meddesk
            ? `<span style="color:var(--amber-soft); font-weight:bold;">Matrícula: ${IDENTITY_PUZZLE.badgeSerial}</span>`
            : "<em>Desconhecida. Examine a Ficha Médica na sala sul-leste.</em>"
      }</p>
      <p>📻 <strong>Receptor de Ondas (${activeScenario.id}):</strong> ${
        state.discoveredClues.radio
          ? `<span style="color:var(--amber-soft); font-weight:bold;">${activeScenario.morseCode}</span>`
          : "<em>Ainda não escutado neste ciclo.</em>"
      }</p>
      <p>📚 <strong>Runas da Biblioteca (${activeScenario.id}):</strong> ${
        state.discoveredClues.library
          ? `<span style="color:var(--amber-soft); font-weight:bold;">"${activeScenario.cipherText}"</span>`
          : "<em>Ainda não pesquisadas neste ciclo.</em>"
      }</p>
    `;
  } else if (currentDiaryTab === "poems") {
    poemBtn.classList.remove("hidden");
    poemBtn.textContent = state.poemStanzaLevel < 4 ? `Revelar Estrofe ${state.poemStanzaLevel + 1}/4` : "Todos os Versos Revelados";
    let html = `<p><strong>VERSOS DO BUNKER (FREQUÊNCIA ${activeScenario.id})</strong> — <em>Compare com O Códice do Vigia (L):</em></p>`;
    if (state.poemStanzaLevel >= 1) html += `<div class="poem-stanza"><strong>ESTROFE I (O PULSO DO FIO)</strong>"${activeScenario.poem1}"</div>`;
    if (state.poemStanzaLevel >= 2) html += `<div class="poem-stanza"><strong>ESTROFE II (A RODA DAS SOMBRAS)</strong>"${activeScenario.poem2}"</div>`;
    if (state.poemStanzaLevel >= 3) html += `<div class="poem-stanza"><strong>ESTROFE III (OS TRÊS PESOS)</strong>"${activeScenario.poem3}"</div>`;
    if (state.poemStanzaLevel >= 4) html += `<div class="poem-stanza"><strong>ESTROFE IV (A FLOR DO VIGIA)</strong>"${IDENTITY_POEM}"</div>`;
    box.innerHTML = html;
  } else {
    const doubtsList = state.doubtHistory.length
      ? state.doubtHistory.slice(-5).map((d) => `<li><em>"${d}"</em></li>`).join("")
      : "<li><em>Nenhum episódio dissociativo registrado ainda.</em></li>";
    box.innerHTML = `
      <p><em>"Escrevi estas pistas em versos para que apenas quem possuir O Códice do Vigia compreenda a chave da escotilha..."</em></p>
      <ul>${doubtsList}</ul>
    `;
  }
}

function openLibraryModal() {
  state.phase = "modal";
  state.discoveredClues.library = true;
  document.getElementById("modal-library").classList.remove("hidden");
  renderLibraryTab("scrap");
}

function switchLibraryTab(tab, btn) {
  document.querySelectorAll("#modal-library .tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderLibraryTab(tab);
}

function renderLibraryTab(tab) {
  const box = document.getElementById("library-content");
  if (tab === "scrap") {
    box.innerHTML = `
      <p><strong>FOLHA INTERCEPTADA DO ARQUIVO (FREQUÊNCIA ${activeScenario.id}):</strong></p>
      <div class="cipher-banner">${activeScenario.cipherText}</div>
      <p>Nota à margem: <em>"Não apliques o mesmo vento às três letras. Consulta a Lei do Pêndulo em O Códice do Vigia."</em></p>
    `;
  } else if (tab === "morse") {
    box.innerHTML = `
      <p><strong>REGISTRO RASGADO DO TELÉGRAFO ELÉTRICO:</strong></p>
      <div class="grid-2">
        <div>1 = .----</div><div>6 = [RASURADO]</div>
        <div>2 = [MANCHADO]</div><div>7 = --...</div>
        <div>3 = ...--</div><div>8 = [RASURADO]</div>
        <div>4 = [MANCHADO]</div><div>9 = ----.</div>
        <div>5 = .....</div><div>0 = -----</div>
      </div>
      <p style="margin-top:8px; font-size:12px;"><em>Manual de Operação (1844): Todo sinal recebido no receptor de ondas curtas deve ser convertido pelo código padrão de pontos e traços dos operadores de fio.</em></p>
    `;
  } else if (tab === "caesar") {
    box.innerHTML = `
      <p><strong>ANOTAÇÃO SOBRE A RODA:</strong></p>
      <p><em>"Quando o ponteiro cruza antes do A, retorna ao Z; quando ultrapassa o Z, reinicia no A. O sentido de cada casa depende da Lei do Pêndulo."</em></p>
    `;
  } else if (tab === "rotors") {
    box.innerHTML = `
      <p><strong>ESQUEMA CORROÍDO DOS ROTORES:</strong></p>
      <p>Os símbolos metálicos foram raspados das chapas de latão. Apenas uma frase sobreviveu: <em>"Cada selo carrega o peso da inicial de seu verdadeiro sentido."</em></p>
    `;
  } else {
    box.innerHTML = `
      <p><strong>REGISTRO DE MATRÍCULAS:</strong></p>
      <p><em>"A primeira letra do alfabeto vale 01; a última vale 26. Conta cada casa com rigor antes de girar o cofre."</em></p>
    `;
  }
}

function openMedDeskModal() {
  state.phase = "modal";
  state.discoveredClues.meddesk = true;
  document.getElementById("modal-meddesk").classList.remove("hidden");
  document.getElementById("meddesk-content").innerHTML = `
    <p>Sobre a mesa metálica há um <strong>crachá parcialmente carbonizado</strong> e uma ficha médica rasgada:</p>
    <div class="cipher-banner" style="font-size:17px; letter-spacing:2px;">MATRÍCULA: ${IDENTITY_PUZZLE.badgeSerial}</div>
    <ul style="font-size:13px; margin:8px 0;">
      <li><strong>1º dígito:</strong> Os dias de uma semana inteira.</li>
      <li><strong>2º dígito:</strong> Os meses de uma gestação humana.</li>
      <li><strong>3º dígito:</strong> O dobro do segundo dígito.</li>
      <li><strong>4º dígito:</strong> A unidade primordial.</li>
      <li><strong>5º dígito:</strong> Um passo antes da vintena.</li>
    </ul>
    <p>Pétalas douradas secas de <em>Helianthus</em> estão prensadas no verso: <em>"As cinco primeiras letras revelam quem você é."</em></p>
  `;
}

function openIdentityModal() {
  state.phase = "modal";
  document.getElementById("modal-identity").classList.remove("hidden");
  const fb = document.getElementById("identity-feedback");
  fb.textContent = state.identityUnlocked ? "✔ IDENTIDADE CONFIRMADA: DR. GIRAS" : "";
  fb.style.color = PALETTE.green;
  updateLetterDisplay();
}

function selectLetterSlot(idx) {
  state.activeLetterSlot = idx;
  updateLetterDisplay();
}

function stepLetter(idx, delta) {
  state.activeLetterSlot = idx;
  state.nameLetters[idx] = (state.nameLetters[idx] + delta + 26) % 26;
  playTone(300 + idx * 40, 0.06, "square", 0.06);
  updateLetterDisplay();
}

function updateLetterDisplay() {
  for (let i = 0; i < 5; i++) {
    const el = document.getElementById(`letter-${i}`);
    el.textContent = ALPHABET[state.nameLetters[i]];
    el.classList.toggle("active-slot", i === state.activeLetterSlot);
  }
}

function verifyIdentityName() {
  const typed = state.nameLetters.map((idx) => ALPHABET[idx]).join("");
  const fb = document.getElementById("identity-feedback");
  if (typed === IDENTITY_PUZZLE.targetName) {
    const firstTime = !state.identityUnlocked;
    state.identityUnlocked = true;
    state.operatorName = "DR. GIRAS";
    const hudId = document.getElementById("hud-identity");
    hudId.textContent = "DR. GIRAS";
    hudId.classList.add("identity-known");
    fb.style.color = PALETTE.green;
    fb.textContent = "✔ MEMÓRIA RESTAURADA! Seu nome é DR. GIRAS (+35% Sanidade).";
    if (firstTime) {
      state.sanity = Math.min(100, state.sanity + 35);
      playTone(523.25, 0.2, "triangle", 0.1, 0);
    }
  } else {
    fb.style.color = PALETTE.red;
    fb.textContent = `✖ REGISTRO "${typed}" INVÁLIDO.`;
    playClankSound();
  }
}

function openRadioModal() {
  state.phase = "modal";
  state.discoveredClues.radio = true;
  document.getElementById("modal-radio").classList.remove("hidden");
  document.getElementById("radio-content").innerHTML = `
    <p>O visor do receptor exibe uma sequência rítmica de sinais (<strong>Frequência ${activeScenario.id}</strong>):</p>
    <div class="morse-banner">${activeScenario.morseCode}</div>
    <p><em>Uma plaqueta metálica oxidada na lateral diz apenas: "Sinais de 1837 — consulte os arquivos do telégrafo".</em></p>
  `;
  playScenarioMorse();
}

function openEnigmaModal() {
  state.phase = "modal";
  document.getElementById("modal-enigma").classList.remove("hidden");
  document.getElementById("enigma-feedback").textContent = "";
  updateRotorDisplay();
}

function stepRotor(idx, delta) {
  state.rotors[idx] = (state.rotors[idx] + delta + 10) % 10;
  playTone(260 + idx * 45, 0.06, "square", 0.06);
  updateRotorDisplay();
}

function updateRotorDisplay() {
  for (let i = 0; i < 3; i++) {
    document.getElementById(`rotor-${i}`).textContent = state.rotors[i];
  }
}

function verifyEnigmaCode() {
  const ok =
    state.rotors[0] === activeScenario.rotors[0] &&
    state.rotors[1] === activeScenario.rotors[1] &&
    state.rotors[2] === activeScenario.rotors[2];

  const fb = document.getElementById("enigma-feedback");
  if (ok) {
    state.doorUnlocked = true;
    fb.style.color = PALETTE.green;
    fb.textContent = "✔ ENGRENAGENS ALINHADAS! A tranca da Porta Blindada Leste foi liberada!";
    playTone(523.25, 0.15, "triangle", 0.1, 0);
    playTone(659.25, 0.25, "triangle", 0.1, 0.14);
  } else {
    fb.style.color = PALETTE.red;
    fb.textContent = `✖ TRAVA BLOQUEADA. Sequência incorreta para a Frequência ${activeScenario.id}.`;
    playClankSound();
  }
}

function openBedModal() {
  state.phase = "modal";
  document.getElementById("modal-bed").classList.remove("hidden");
}

function rotateCipherOnSleep() {
  state.previousFrequency = activeScenario.id;
  const others = SCENARIOS.filter((s) => s.id !== activeScenario.id);
  activeScenario = others[Math.floor(Math.random() * others.length)];
  document.getElementById("hud-scenario").textContent = activeScenario.id;
  state.discoveredClues.radio = false;
  state.discoveredClues.library = false;
  state.cipherShiftedOnSleep = true;
  state.rotors = [0, 0, 0];
  state.doorUnlocked = false;
}

function sleepInBed() {
  closeAllModals();
  state.day++;
  state.sleepCount++;

  if (state.day > state.maxDays) {
    startEndingCinematic("defeat");
    return;
  }

  rotateCipherOnSleep();
  state.sanity = 100;
  state.timeLeft = 900;
  state.doubtTimer = 11;

  playTone(220, 0.35, "sine", 0.08, 0);
  showInGameDialogue(
    state.operatorName,
    `Dia ${String(state.day).padStart(2, "0")}/30... A frequência mudou de ${state.previousFrequency} para ${activeScenario.id}, e os versos do meu diário se reescreveram!`
  );
}

function handleDoorInteraction() {
  if (state.doorUnlocked) {
    startEndingCinematic("good");
  } else {
    playClankSound();
    state.player.shake = 12;
    showInGameDialogue(
      "PORTA BLINDADA (TRANCADA)",
      `O indicador vermelho pulsa no aço frio. Decifre os versos da Frequência ${activeScenario.id} e insira os 3 dígitos na Máquina de Enigma.`
    );
  }
}

document.getElementById("btn-diary").onclick = () => {
  if (state.phase === "play") openDiaryModal();
};

// =========================================================================
// 10. FÍSICA, COLISÃO, RAYCASTING & RENDERIZAÇÃO
// =========================================================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

function isSolidTile(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
  const t = LEVEL_MAP[ty][tx];
  return t === 1 || t === 2 || t === 3;
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function canMoveTo(nx, ny) {
  const hbX = nx + 1;
  const hbY = ny + 3;
  const hbW = state.player.w - 2;
  const hbH = state.player.h - 4;

  const x1 = Math.floor(hbX / TILE_SIZE);
  const y1 = Math.floor(hbY / TILE_SIZE);
  const x2 = Math.floor((hbX + hbW) / TILE_SIZE);
  const y2 = Math.floor((hbY + hbH) / TILE_SIZE);

  for (let ty = y1; ty <= y2; ty++) {
    for (let tx = x1; tx <= x2; tx++) {
      if (isSolidTile(tx, ty)) return false;
    }
  }

  for (const obj of OBJECTS) {
    if (!obj.solid) continue;
    if (obj.type === "codex_pickup" && state.hasCodex) continue;
    if (rectsOverlap(hbX, hbY, hbW, hbH, obj.x, obj.y, obj.w, obj.h)) return false;
  }

  return true;
}

function hasLineOfSight(x0, y0, x1, y1) {
  const dist = Math.hypot(x1 - x0, y1 - y0);
  const steps = Math.ceil(dist / 6);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x0 + (x1 - x0) * t;
    const py = y0 + (y1 - y0) * t;
    if (isSolidTile(Math.floor(px / TILE_SIZE), Math.floor(py / TILE_SIZE))) return false;
  }
  return true;
}

function drawDetailedScientist(targetCtx, px, py, dir, walkFrame, scale = 1) {
  const bob = Math.abs(Math.sin(walkFrame)) * 1.5;
  const x = Math.round(px);
  const y = Math.round(py - bob * scale);

  targetCtx.save();
  targetCtx.translate(x, y);
  if (scale !== 1) targetCtx.scale(scale, scale);

  targetCtx.fillStyle = "rgba(0, 0, 0, 0.55)";
  targetCtx.fillRect(2, 21, 12, 3);

  const stepOffset = Math.round(Math.sin(walkFrame) * 1.5);
  targetCtx.fillStyle = PALETTE.void;
  targetCtx.fillRect(4, 18 + stepOffset, 3, 4);
  targetCtx.fillRect(9, 18 - stepOffset, 3, 4);

  targetCtx.fillStyle = PALETTE.parchmentDim;
  targetCtx.fillRect(3, 9, 10, 10);
  targetCtx.fillStyle = PALETTE.brickLight;
  targetCtx.fillRect(3, 16, 10, 3);
  targetCtx.fillRect(7, 10, 1, 9);

  targetCtx.fillStyle = PALETTE.skin;
  targetCtx.fillRect(4, 2, 8, 7);
  targetCtx.fillStyle = PALETTE.parchmentBright;
  targetCtx.fillRect(3, 1, 10, 2);
  targetCtx.fillRect(3, 3, 2, 4);
  targetCtx.fillRect(11, 3, 2, 4);

  if (dir !== "up") {
    targetCtx.fillStyle = PALETTE.parchmentBright;
    targetCtx.fillRect(5, 7, 6, 2);
  }

  targetCtx.fillStyle = PALETTE.void;
  if (dir === "down") {
    targetCtx.fillRect(4, 4, 3, 2);
    targetCtx.fillRect(9, 4, 3, 2);
    targetCtx.fillStyle = PALETTE.parchmentBright;
    targetCtx.fillRect(5, 4, 1, 1);
    targetCtx.fillRect(10, 4, 1, 1);
  } else if (dir === "left") {
    targetCtx.fillRect(3, 4, 3, 2);
    targetCtx.fillStyle = PALETTE.parchmentBright;
    targetCtx.fillRect(4, 4, 1, 1);
  } else if (dir === "right") {
    targetCtx.fillRect(10, 4, 3, 2);
    targetCtx.fillStyle = PALETTE.parchmentBright;
    targetCtx.fillRect(11, 4, 1, 1);
  }

  const lx = dir === "left" ? 1 : 13;
  targetCtx.fillStyle = PALETTE.rustWood;
  targetCtx.fillRect(lx, 12, 2, 2);
  targetCtx.fillStyle = PALETTE.amber;
  targetCtx.fillRect(lx, 14, 2, 3);

  targetCtx.restore();
}

let lastTime = performance.now();

function update(dt) {
  if (state.player.shake > 0) state.player.shake -= dt * 45;

  for (const d of dustParticles) {
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    if (d.y < 0) d.y = 256;
    if (d.x < 0) d.x = 480;
    if (d.x > 480) d.x = 0;
  }

  const interactBanner = document.getElementById("interact-banner");

  if (state.phase === "play") {
    state.timeLeft -= dt;
    state.sanity = Math.max(0, state.sanity - dt * 0.24);

    if (state.timeLeft <= 0) sleepInBed();
    if (state.sanity <= 0) {
      startEndingCinematic("defeat");
    }

    const dialogueOpen = !document.getElementById("dialogue-box").classList.contains("hidden");
    if (state.doubtVisibleTimer > 0) {
      state.doubtVisibleTimer -= dt;
      if (state.doubtVisibleTimer <= 0) dismissDoubtBox();
    } else if (!dialogueOpen) {
      state.doubtTimer -= dt;
      if (state.doubtTimer <= 0) {
        triggerMidGameDoubt();
        state.doubtTimer = 18;
      }
    }

    const speed = 64;
    let dx = 0;
    let dy = 0;
    if (keys["w"] || keys["arrowup"]) { dy -= 1; state.player.dir = "up"; }
    if (keys["s"] || keys["arrowdown"]) { dy += 1; state.player.dir = "down"; }
    if (keys["a"] || keys["arrowleft"]) { dx -= 1; state.player.dir = "left"; }
    if (keys["d"] || keys["arrowright"]) { dx += 1; state.player.dir = "right"; }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx = (dx / len) * speed * dt;
      dy = (dy / len) * speed * dt;
      if (canMoveTo(state.player.x + dx, state.player.y)) state.player.x += dx;
      if (canMoveTo(state.player.x, state.player.y + dy)) state.player.y += dy;
      state.player.walkFrame += dt * 9;
    } else {
      state.player.walkFrame = 0;
    }

    const near = getNearestObject();
    if (near) {
      interactBanner.classList.remove("hidden");
      document.getElementById("interact-target-name").textContent = near.name;
    } else {
      interactBanner.classList.add("hidden");
    }
  } else {
    interactBanner.classList.add("hidden");
  }

  document.getElementById("hud-day").textContent = `${String(state.day).padStart(2, "0")}/${state.maxDays}`;
  const mins = Math.max(0, Math.floor(state.timeLeft / 60));
  const secs = Math.max(0, Math.floor(state.timeLeft % 60));
  document.getElementById("hud-clock").textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  document.getElementById("hud-sanity").textContent = `${Math.ceil(state.sanity)}%`;
}

function render() {
  ctx.save();
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const zoom = CAMERA_MODES[state.cameraIdx].zoom;
  if (zoom > 1) {
    const cx = state.player.x + 8;
    const cy = state.player.y + 8;
    const viewW = canvas.width / zoom;
    const viewH = canvas.height / zoom;
    const camX = Math.max(0, Math.min(480 - viewW, cx - viewW / 2));
    const camY = Math.max(0, Math.min(270 - viewH, cy - viewH / 2));
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);
  }

  if (state.player.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3);
  }

  for (let ty = 0; ty < MAP_H; ty++) {
    for (let tx = 0; tx < MAP_W; tx++) {
      const code = LEVEL_MAP[ty][tx];
      let spr = spriteBank.floorClean;
      if (code === 4) spr = spriteBank.floorCrack;
      else if (code === 5) spr = spriteBank.floorPaving;
      else if (code === 1) spr = spriteBank.wallNormal;
      else if (code === 2) spr = spriteBank.wallPipe;
      else if (code === 3) spr = spriteBank.wallStone;
      ctx.drawImage(spr, tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }

  ctx.fillStyle = PALETTE.rustWood;
  ctx.fillRect(32, 24, 16, 32);
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.fillRect(34, 32, 12, 21);
  ctx.fillStyle = PALETTE.parchmentBright;
  ctx.fillRect(35, 26, 10, 5);

  ctx.fillStyle = PALETTE.rustWood;
  ctx.fillRect(56, 26, 14, 14);
  ctx.fillStyle = PALETTE.parchmentBright;
  ctx.fillRect(59, 30, 8, 6);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(62, 30, 1, 6);

  ctx.fillStyle = PALETTE.rustWood;
  ctx.fillRect(32, 141, 46, 14);
  ctx.fillRect(96, 141, 46, 14);
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(34, 143, 42, 4);
  ctx.fillRect(98, 143, 42, 4);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(36, 143, 5, 4);
  ctx.fillRect(49, 143, 4, 4);
  ctx.fillRect(102, 143, 6, 4);

  if (!state.hasCodex) {
    ctx.fillStyle = PALETTE.brickDark;
    ctx.fillRect(224, 176, 16, 14);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(227, 178, 10, 8);
    ctx.fillStyle = PALETTE.parchmentBright;
    ctx.fillRect(228, 179, 8, 6);
  }

  ctx.fillStyle = PALETTE.brickLight;
  ctx.fillRect(195, 26, 16, 14);
  ctx.fillStyle = PALETTE.void;
  ctx.fillRect(197, 28, 12, 5);
  ctx.fillStyle = PALETTE.green;
  ctx.fillRect(199, 29, 4, 3);

  ctx.fillStyle = PALETTE.rustWood;
  ctx.fillRect(227, 26, 32, 14);
  ctx.fillStyle = PALETTE.brickDark;
  ctx.fillRect(230, 28, 26, 10);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(233, 30, 4, 5);
  ctx.fillRect(241, 30, 4, 5);
  ctx.fillRect(249, 30, 4, 5);

  ctx.fillStyle = PALETTE.rustWood;
  ctx.fillRect(344, 132, 32, 14);
  ctx.fillStyle = PALETTE.parchmentBright;
  ctx.fillRect(348, 134, 10, 9);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(362, 135, 9, 7);

  ctx.fillStyle = PALETTE.brickDark;
  ctx.fillRect(404, 164, 24, 24);
  ctx.fillStyle = PALETTE.brickLight;
  ctx.fillRect(406, 166, 20, 20);
  ctx.fillStyle = state.identityUnlocked ? PALETTE.green : PALETTE.amber;
  ctx.fillRect(412, 173, 8, 6);

  ctx.fillStyle = PALETTE.brickDark;
  ctx.fillRect(462, 56, 18, 32);
  ctx.fillStyle = PALETTE.brickLight;
  ctx.fillRect(464, 58, 14, 28);
  ctx.fillStyle = state.doorUnlocked ? PALETTE.green : PALETTE.red;
  ctx.fillRect(466, 69, 4, 6);

  drawDetailedScientist(ctx, state.player.x - 2, state.player.y - 8, state.player.dir, state.player.walkFrame, 1);

  const lightX = state.player.x + 6;
  const lightY = state.player.y + 4;
  const maxRadius = state.sanity < 45 ? 76 : 112;

  for (let ty = 0; ty < MAP_H; ty++) {
    for (let tx = 0; tx < MAP_W; tx++) {
      const cx = tx * TILE_SIZE + 8;
      const cy = ty * TILE_SIZE + 8;
      const dist = Math.hypot(cx - lightX, cy - lightY);
      let darkness = 0.94;
      if (dist < maxRadius && hasLineOfSight(lightX, lightY, cx, cy)) {
        darkness = Math.max(0.06, (dist / maxRadius) * 0.88);
      }
      ctx.fillStyle = `rgba(18, 17, 26, ${darkness.toFixed(2)})`;
      ctx.fillRect(tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE);
    }
  }

  const halo = ctx.createRadialGradient(lightX, lightY, 6, lightX, lightY, maxRadius);
  halo.addColorStop(0, "rgba(224, 122, 53, 0.22)");
  halo.addColorStop(1, "rgba(224, 122, 53, 0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 480, 270);

  for (const d of dustParticles) {
    if (Math.hypot(d.x - lightX, d.y - lightY) < maxRadius * 0.75) {
      ctx.fillStyle = `rgba(245, 240, 230, ${d.alpha})`;
      ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 1);
    }
  }

  if (state.phase === "play") {
    const near = getNearestObject();
    if (near) {
      const label = `[E] ${near.name}`;
      ctx.font = "bold 9px monospace";
      const textW = Math.ceil(ctx.measureText(label).width);
      const bw = textW + 8;
      const bx = Math.max(4, Math.min(480 - bw - 4, Math.round(near.x + near.w / 2 - bw / 2)));
      const by = Math.max(4, Math.round(near.y - 15));
      ctx.fillStyle = "#0e0d14";
      ctx.fillRect(bx, by, bw, 13);
      ctx.strokeStyle = PALETTE.amber;
      ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, 12);
      ctx.fillStyle = PALETTE.parchmentBright;
      ctx.fillText(label, bx + 4, by + 10);
    }
  }

  ctx.restore();
}

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
