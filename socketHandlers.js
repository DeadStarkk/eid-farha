import { randomUUID } from 'crypto';
import { 
    players, gameState, RELATIVES, COLORS, MAX_PLAYERS, 
    hostSocketId, setHostSocketId, 
    ipRateLimits, socketRateLimits, checkRateLimit,
    broadcastGameUpdate, broadcastPlayerUpdate, broadcastGameStateDelta, broadcastGamePhase,
    startTriviaTimer, stopTimer,
    calculateFaz3aLevels, resetGameState, finalizeEnvelopeChoice, advanceMajlis 
} from './gameLogic.js';

export function registerSocketHandlers(io, socket, defaultQuestions) {
    const clientIp = socket.handshake.address;

    // Initial state
    socket.emit('game_update', { 
        players: players.filter(p => !p.disconnected), 
        gameState, 
        relatives: RELATIVES,
        isHostClaimed: !!hostSocketId,
        isYouHost: socket.id === hostSocketId
    });

    // Rate limited join
    socket.on('join_game', (data, callback) => {
        if (!checkRateLimit(clientIp, ipRateLimits, 5, 60000)) {
            if (callback) callback({ success: false, message: 'Too many join attempts. Please wait.' });
            return;
        }
        handleJoinGame(io, socket, data, callback);
    });

    socket.on('rejoin_game', (data, callback) => handleRejoinGame(io, socket, data, callback));

    // Host Authorization Helper (Strict)
    const hostOnly = (handler) => (...args) => {
        if (socket.id !== hostSocketId) {
            console.warn(`Unauthorized host action from ${socket.id}`);
            return;
        }
        handler(...args);
    };

    socket.on('claim_host', ({ token }, callback) => {
        const adminToken = process.env.ADMIN_TOKEN || 'default_admin_123';
        if (token === adminToken) {
            setHostSocketId(socket.id);
            console.log(`Host claimed by ${socket.id}`);
            if (callback) callback({ success: true });
            
            // Re-sync all to show host is claimed
            io.emit('game_update', { 
                players: players.filter(p => !p.disconnected), 
                gameState, 
                relatives: RELATIVES,
                isHostClaimed: true
            });
            // Inform specifically the new host
            socket.emit('game_update', { 
                players: players.filter(p => !p.disconnected), 
                gameState, 
                relatives: RELATIVES,
                isHostClaimed: true,
                isYouHost: true
            });
        } else {
            if (callback) callback({ success: false, message: 'Invalid Admin Token' });
        }
    });

    socket.on('start_game', hostOnly(() => {
        gameState.status = 'day_trivia';
        gameState.currentDay = 1;
        startTriviaTimer(io);
        broadcastGameUpdate(io);
        console.log('Game started');
    }));

    socket.on('next_day', hostOnly((data) => handleNextDay(io, socket, data, defaultQuestions)));
    socket.on('advance_majlis', hostOnly(() => advanceMajlis(io)));
    socket.on('restart_game', hostOnly(() => {
        resetGameState();
        broadcastGameUpdate(io);
        console.log('Game restarted by host');
    }));

    socket.on('submit_answer', (data) => {
        if (!checkRateLimit(socket.id, socketRateLimits, 5, 1000)) return;
        handleSubmitAnswer(io, socket, data);
    });

    socket.on('select_relative', (data) => handleSelectRelative(io, socket, data));
    socket.on('choose_envelope', (data) => handleChooseEnvelope(io, socket, data));
    socket.on('confirm_faz3a', (data) => handleConfirmFaz3a(io, socket, data));
    socket.on('cancel_faz3a', (data) => handleCancelFaz3a(io, socket, data));

    socket.on('trigger_haptic', (data) => {
        if (!checkRateLimit(socket.id, socketRateLimits, 2, 1000)) return;
        handleTriggerHaptic(io, data);
    });

    socket.on('disconnect', () => {
        if (socket.id === hostSocketId) setHostSocketId(null);
        handleDisconnect(io, socket);
        socketRateLimits.delete(socket.id);
    });
}

// Handler Implementations
function handleJoinGame(io, socket, data, callback) {
    const activePlayers = players.filter(p => !p.disconnected);
    if (activePlayers.length >= MAX_PLAYERS) {
        if (callback) callback({ success: false, message: 'المجلس ممتلئ!' });
        return;
    }

    let playerName = (typeof data === 'object' && data !== null) ? data.name : data;
    let avatarUrl = (typeof data === 'object' && data !== null) ? data.avatar : '';

    if (typeof playerName !== 'string') playerName = 'Guest';
    playerName = playerName.trim().substring(0, 25) || 'Guest';

    if (players.find(p => p.socketId === socket.id && !p.disconnected)) {
        if (callback) callback({ success: false, message: 'أنت موجود بالفعل في المجلس!' });
        return;
    }

    const newPlayer = {
        id: randomUUID(),
        socketId: socket.id,
        name: playerName,
        points: 0,
        wallet: 0,
        faz3aLevel: 'none',
        faz3aUsesLeft: 0,
        color: COLORS[players.length % COLORS.length],
        avatar: avatarUrl,
        disconnected: false
    };

    players.push(newPlayer);
    io.emit('player_joined', newPlayer);
    if (callback) callback({ success: true, player: newPlayer });
}

function handleRejoinGame(io, socket, { playerId }, callback) {
    const player = players.find(p => p.id === playerId);
    if (!player) {
        if (callback) callback({ success: false, message: 'لم يتم العثور على اللاعب.' });
        return;
    }
    player.socketId = socket.id;
    player.disconnected = false;
    broadcastPlayerUpdate(io, player);
    if (callback) callback({ success: true, player });
}

function handleSubmitAnswer(io, socket, { playerId, choice }) {
    if (gameState.isLocked) return;
    if (gameState.answeredPlayers.includes(playerId)) return;

    const player = players.find(p => p.id === playerId);
    if (player && gameState.currentQuestion) {
        const isCorrect = choice === gameState.currentQuestion.a;
        let points = gameState.status === 'night_trivia' ? 200 : (gameState.status === 'fitr_trivia' ? 500 : 100);
        
        const isLaylatulQadr = gameState.status === 'night_trivia' && Math.random() < 0.2;
        if (isLaylatulQadr && isCorrect) points = 1000;

        gameState.answeredPlayers.push(playerId);
        gameState.playerChoices[playerId] = choice;
        if (isCorrect) player.points += points;
        
        if (isCorrect) broadcastPlayerUpdate(io, player);
        broadcastGameStateDelta(io, { 
            answeredPlayers: gameState.answeredPlayers,
            playerChoices: gameState.playerChoices
        });
        
        if (isCorrect && isLaylatulQadr) socket.emit('laylatul_qadr_bonus');
    }
}

function handleNextDay(io, socket, { day }, defaultQuestions) {
    stopTimer();
    gameState.currentDay = day;
    gameState.currentQuestion = defaultQuestions[day] || null;
    gameState.isLocked = false;
    gameState.answeredPlayers = [];
    gameState.playerChoices = {};
    gameState.timeLeft = 15;
    
    if (day === 21) {
        gameState.status = 'transition_to_night';
        broadcastGamePhase(io);
        setTimeout(() => {
            gameState.status = 'night_trivia';
            startTriviaTimer(io);
        }, 5000);
        return;
    }

    if (day > 21 && day <= 29) gameState.status = 'night_trivia';
    else if (day === 30) gameState.status = 'fitr_trivia';
    else if (day > 30) {
        calculateFaz3aLevels();
        players.sort((a, b) => b.points - a.points);
        gameState.status = 'majlis';
        gameState.activePlayerIndex = 0;
        gameState.selectedRelativeIndex = null;
        gameState.timeLeft = null;
        gameState.relativesData = RELATIVES.map((r, idx) => ({
            id: idx, name: r.name, title: r.title, image: r.image,
            personality: r.personality, hint: r.hint,
            availableEnvelopes: r.envelopes
                .map((amt, oIdx) => ({ id: `${idx}-${oIdx}`, amount: amt }))
                .sort(() => Math.random() - 0.5)
        }));
    } else gameState.status = 'day_trivia';

    if (['day_trivia', 'night_trivia', 'fitr_trivia'].includes(gameState.status)) startTriviaTimer(io);
    else broadcastGamePhase(io);
}

function handleSelectRelative(io, socket, relativeIndex) {
    const activePlayer = players[gameState.activePlayerIndex];
    if (activePlayer && activePlayer.socketId === socket.id) {
        gameState.selectedRelativeIndex = relativeIndex;
        broadcastGameStateDelta(io, { selectedRelativeIndex: relativeIndex });
    }
}

function handleChooseEnvelope(io, socket, { playerId, envelopeIndex }) {
    const activePlayer = players[gameState.activePlayerIndex];
    if (activePlayer && activePlayer.id === playerId && gameState.selectedRelativeIndex !== null) {
        const relative = gameState.relativesData[gameState.selectedRelativeIndex];
        const envelope = relative.availableEnvelopes[envelopeIndex];
        const amount = envelope.amount;
        const maxPossible = Math.max(...relative.availableEnvelopes.map(e => e.amount));
        
        if (amount < maxPossible && activePlayer.faz3aUsesLeft > 0) {
            socket.emit('faz3a_triggered', { 
                message: relative.hint || "متاكد؟ القريب يلمح لك تغير رايك! 😉",
                pendingIndex: envelopeIndex, pendingAmount: amount
            });
            io.emit('faz3a_warning', { playerName: activePlayer.name });
            return;
        }
        finalizeEnvelopeChoice(io, activePlayer, envelopeIndex);
    }
}

function handleConfirmFaz3a(io, socket, { playerId, envelopeIndex }) {
    const activePlayer = players[gameState.activePlayerIndex];
    if (activePlayer && activePlayer.id === playerId && gameState.selectedRelativeIndex !== null) {
        finalizeEnvelopeChoice(io, activePlayer, envelopeIndex);
    }
}

function handleCancelFaz3a(io, socket, { playerId }) {
    const activePlayer = players[gameState.activePlayerIndex];
    if (activePlayer && activePlayer.id === playerId && activePlayer.faz3aUsesLeft > 0) {
        activePlayer.faz3aUsesLeft--;
        broadcastPlayerUpdate(io, activePlayer);
    }
}

function handleTriggerHaptic(io, { playerId }) {
    const targetPlayer = players.find(p => p.id === playerId);
    if (targetPlayer && targetPlayer.socketId) io.to(targetPlayer.socketId).emit('vibrate');
}

function handleDisconnect(io, socket) {
    const player = players.find(p => p.socketId === socket.id);
    if (player) {
        player.disconnected = true;
        player.socketId = null;
        broadcastPlayerUpdate(io, player);
    }
}
