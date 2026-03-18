import { randomUUID } from 'crypto';

// Constants
export const MAX_PLAYERS = 10;
export const COLORS = [
  '#FF5733', '#33FF57', '#3357FF', '#F333FF',
  '#33FFF3', '#F3FF33', '#FF8333', '#8333FF',
  '#FF3380', '#33FFB5'
];

export const RELATIVES = [
  {
    name: 'الجد',
    title: 'The Heavy Hitter',
    image: '/grandfather.webp',
    personality: 'وقور، كريم لدرجة كبيرة، يلبس مشلح. لا يؤمن بالفكة؛ يا يعطيك الجائزة الكبرى يا يعطيك "درس في الصبر".',
    envelopes: [500, 200, 5],
    hint: "يا ولدي، ترا العيدية ما تجي إلا مرة بالسنة... متأكد من هالظرف؟",
    lottiePath: "https://lottie.host/8017e4f1-3316-43dd-9333-66f97f7ca72d/mX78r6z1R4.json"
  },
  {
    name: 'الجدة',
    title: 'The Safe Haven',
    image: '/grandmother.webp',
    personality: 'ودودة، ريحتها عود ومعمول. ما تحب تشوف أحد "خسران". ما عندها الـ 500 لكن تضمن الكل يطلع مبسوط.',
    envelopes: [100, 50, 20],
    hint: "يا حبيبي، قلبي يقول لي الظرف الثاني فيه خير أكثر... وش رايك؟",
    lottiePath: "https://lottie.host/8017e4f1-3316-43dd-9333-66f97f7ca72d/mX78r6z1R4.json"
  },
  {
    name: 'العم',
    title: 'The Traditionalist',
    image: '/paternal-uncle.webp',
    personality: 'عملي وصريح. هو الرجل "المتوسط". يعطي المطلوب بالضبط - لا أكثر ولا أقل.',
    envelopes: [100, 50, 10],
    hint: "خلك فطين، فكر زين قبل ما تفتح... تبي تغير؟",
    lottiePath: "https://lottie.host/8017e4f1-3316-43dd-9333-66f97f7ca72d/mX78r6z1R4.json"
  },
  {
    name: 'العمة',
    title: 'The Generous Favorite',
    image: '/paternal-aunt.webp',
    personality: 'أنيقة، اجتماعية وتحب تدلع عيالها. هي اللي دائماً تزيد "بونص" لأن لبسك عجبها.',
    envelopes: [200, 100, 50],
    hint: "يا بطل، عيديّتي دايماً هي الأفضل، لا تستعجل... تبي تختار غيره؟",
    lottiePath: "https://lottie.host/8017e4f1-3316-43dd-9333-66f97f7ca72d/mX78r6z1R4.json"
  },
  {
    name: 'الخال',
    title: 'The Wild Card / Prankster',
    image: '/maternal-uncle.webp',
    personality: 'فرفوش ويحب يطقطق. ممكن يغنيك، وممكن يعطيك "لبانة". اللعب معه مغامرة.',
    envelopes: [500, 10, 1],
    hint: "هاه! طحت في الفخ؟ ولا تبيني أعطيك فرصة ثانية وتغير رايك؟",
    lottiePath: "https://lottie.host/8017e4f1-3316-43dd-9333-66f97f7ca72d/mX78r6z1R4.json"
  }
];

// Shared State
export let players = [];
export let gameState = {
  status: 'waiting',
  currentDay: 0,
  currentQuestion: null,
  activePlayerIndex: 0,
  currentRelativeIndex: 0,
  timeLeft: null,
  isLocked: false,
  answeredPlayers: [],
  playerChoices: {}
};

let timerInterval = null;
export let hostSocketId = null;

export function setHostSocketId(id) { hostSocketId = id; }

// Rate Limiting Helpers
export const ipRateLimits = new Map();
export const socketRateLimits = new Map();

export function checkRateLimit(id, map, limit, interval) {
    const now = Date.now();
    const entry = map.get(id) || { lastTime: 0, count: 0 };
    
    if (now - entry.lastTime > interval) {
        entry.count = 1;
        entry.lastTime = now;
        map.set(id, entry);
        return true;
    }
    
    if (entry.count < limit) {
        entry.count++;
        map.set(id, entry);
        return true;
    }
    
    return false;
}

// Logic Functions
export function stripAnswer(state) {
    if (!state.currentQuestion || state.isLocked) return state;
    const { a, ...strippedQuestion } = state.currentQuestion;
    return { ...state, currentQuestion: strippedQuestion };
}

export function broadcastGameUpdate(io) {
    const strippedGS = stripAnswer(gameState);
    io.emit('game_update', { 
        players: players.filter(p => !p.disconnected), 
        gameState: strippedGS,
        isHostClaimed: !!hostSocketId
    });
}

export function broadcastPlayerUpdate(io, player) {
    if (!player) return;
    io.emit('player_update', { 
        id: player.id, 
        points: player.points, 
        wallet: player.wallet, 
        faz3aLevel: player.faz3aLevel, 
        faz3aUsesLeft: player.faz3aUsesLeft,
        disconnected: player.disconnected
    });
}

export function broadcastGameStateDelta(io, delta) {
    io.emit('game_state_delta', delta);
}

export function broadcastGamePhase(io) {
    const strippedGS = stripAnswer(gameState);
    io.emit('game_phase_change', { 
        status: gameState.status, 
        currentDay: gameState.currentDay,
        currentQuestion: strippedGS.currentQuestion,
        relativesData: gameState.relativesData
    });
}

export function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

export function startTriviaTimer(io) {
    stopTimer();
    gameState.timeLeft = 15;
    gameState.isLocked = false;
    
    // Initial sync for phase start
    broadcastGamePhase(io);

    timerInterval = setInterval(() => {
        gameState.timeLeft--;
        if (gameState.timeLeft <= 0) {
            gameState.timeLeft = 0;
            gameState.isLocked = true;
            stopTimer();
        }
        broadcastGameStateDelta(io, { timeLeft: gameState.timeLeft, isLocked: gameState.isLocked });
    }, 1000);
}

export function calculateFaz3aLevels(io) {
    players.forEach(p => {
        let changed = false;
        const oldLevel = p.faz3aLevel;
        if (p.points >= 4000) { p.faz3aLevel = 'gold'; p.faz3aUsesLeft = 5; changed = (oldLevel !== 'gold'); }
        else if (p.points >= 2500) { p.faz3aLevel = 'silver'; p.faz3aUsesLeft = 3; changed = (oldLevel !== 'silver'); }
        else if (p.points >= 1200) { p.faz3aLevel = 'bronze'; p.faz3aUsesLeft = 1; changed = (oldLevel !== 'bronze'); }
        else { p.faz3aLevel = 'none'; p.faz3aUsesLeft = 0; changed = (oldLevel !== 'none'); }
        
        if (changed && io) broadcastPlayerUpdate(io, p);
    });
}

export function resetGameState() {
    players.length = 0;
    gameState.status = 'waiting';
    gameState.currentDay = 0;
    gameState.currentQuestion = null;
    gameState.activePlayerIndex = 0;
    gameState.currentRelativeIndex = 0;
    gameState.timeLeft = null;
    gameState.isLocked = false;
    gameState.answeredPlayers = [];
    gameState.playerChoices = {};
    stopTimer();
}

export function finalizeEnvelopeChoice(io, player, envelopeIndex) {
    if (gameState.selectedRelativeIndex === null) return;
    
    const relative = gameState.relativesData[gameState.selectedRelativeIndex];
    if (!relative) return;

    const envelope = relative.availableEnvelopes[envelopeIndex];
    if (!envelope) return;
    const amount = envelope.amount;
    
    relative.availableEnvelopes.splice(envelopeIndex, 1);
    io.emit('envelope_chosen', { playerId: player.id, amount, relativeIndex: gameState.selectedRelativeIndex });
    
    player.wallet += amount;
    gameState.selectedRelativeIndex = null;

    broadcastPlayerUpdate(io, player);
    broadcastGameStateDelta(io, { 
        selectedRelativeIndex: null, 
        relativesData: gameState.relativesData 
    });

    setTimeout(() => {
        advanceMajlis(io);
    }, 4000);
}

export function advanceMajlis(io) {
    if (gameState.status !== 'majlis' || players.length === 0) return;

    const totalEnvelopesLeft = (gameState.relativesData || []).reduce((acc, r) => acc + (r.availableEnvelopes?.length || 0), 0);
    
    if (totalEnvelopesLeft === 0) {
        gameState.status = 'game_over';
        broadcastGamePhase(io);
    } else {
        gameState.activePlayerIndex = (gameState.activePlayerIndex + 1) % players.length;
        broadcastGameStateDelta(io, { activePlayerIndex: gameState.activePlayerIndex });
    }
}
