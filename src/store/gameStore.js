import { create } from 'zustand';
import { io } from 'socket.io-client';

const SOCKET_SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:3001";

export const useGameStore = create((set, get) => ({
  // Core State
  socket: null,
  connectionStatus: 'connecting',
  players: [],
  gameState: { status: 'waiting' },
  relatives: [],
  isHostClaimed: false,
  isYouHost: false,
  player: null, // Local player data (for PlayerScreen)
  
  // UI/Animation State (Host)
  flyingMoney: [],
  revealState: null,
  isTense: false,
  bannerInfo: null,
  volume: 0.5,

  // UI/Animation State (Player)
  faz3aAlert: null,
  showLaylatulQadr: false,
  isSelectionPending: false,
  feedback: null, // { isCorrect, id }
  showMiniLeaderboard: false,

  // Actions
  setVolume: (volume) => set({ volume }),
  setFaz3aAlert: (alert) => set({ faz3aAlert: alert }),
  setIsSelectionPending: (pending) => set({ isSelectionPending: pending }),
  setFeedback: (feedback) => set({ feedback }),
  setShowMiniLeaderboard: (show) => set({ showMiniLeaderboard: show }),
  
  connect: (isHost = false) => {
    const { socket: existingSocket } = get();
    if (existingSocket) existingSocket.close();

    set({ connectionStatus: 'connecting' });

    const newSocket = io(SOCKET_SERVER_URL, {
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
      timeout: 10000,
    });

    newSocket.on('connect', () => {
      set({ connectionStatus: 'connected' });
      if (!isHost) {
        const savedPlayerId = localStorage.getItem('eidFarhaPlayerId');
        if (savedPlayerId) {
          newSocket.emit('rejoin_game', { playerId: savedPlayerId }, (response) => {
            if (response.success) set({ player: response.player });
            else localStorage.removeItem('eidFarhaPlayerId');
          });
        }
      }
    });

    newSocket.on('disconnect', () => set({ connectionStatus: 'disconnected' }));
    newSocket.on('connect_error', () => set({ connectionStatus: 'failed' }));
    newSocket.on('reconnect_failed', () => set({ connectionStatus: 'failed' }));

    newSocket.on('game_update', (data) => {
      const currentPlayer = get().player;
      set({ 
        players: data.players, 
        gameState: data.gameState,
        relatives: data.relatives || get().relatives,
        isHostClaimed: data.isHostClaimed !== undefined ? data.isHostClaimed : get().isHostClaimed,
        isSelectionPending: false,
        player: !isHost ? (data.players.find(p => p.id === currentPlayer?.id) || currentPlayer) : null
      });
      if (data.isYouHost !== undefined) set({ isYouHost: data.isYouHost });
    });

    newSocket.on('player_joined', (newPlayer) => {
      set(state => ({ players: [...state.players, newPlayer] }));
    });

    newSocket.on('player_update', (updatedPlayer) => {
      set(state => {
        const players = state.players.map(p => p.id === updatedPlayer.id ? { ...p, ...updatedPlayer } : p);
        const currentPlayer = (!isHost && state.player?.id === updatedPlayer.id) ? { ...state.player, ...updatedPlayer } : state.player;
        return { players, player: currentPlayer };
      });
    });

    newSocket.on('game_state_delta', (delta) => {
      set(state => ({ gameState: { ...state.gameState, ...delta } }));
    });

    newSocket.on('game_phase_change', (data) => {
      set(state => ({ 
        gameState: { ...state.gameState, ...data },
        relatives: data.relativesData || state.relatives 
      }));
    });

    if (isHost) {
      newSocket.on('envelope_chosen', ({ playerId, amount, relativeIndex }) => {
        const player = get().players.find(p => p.id === playerId || p.socketId === playerId);
        const playerName = player ? player.name : 'أحد الضيوف';
        
        set({ revealState: { playerName, amount, relativeIndex } });
        
        setTimeout(() => {
          set({ revealState: null });
          const id = Date.now();
          set(state => ({ flyingMoney: [...state.flyingMoney, { id, amount }] }));
          setTimeout(() => set(state => ({ flyingMoney: state.flyingMoney.filter(m => m.id !== id) })), 2000);
        }, 6000);
      });

      newSocket.on('faz3a_warning', () => {
        set({ isTense: true });
        setTimeout(() => set({ isTense: false }), 3000);
      });
    } else {
      newSocket.on('faz3a_triggered', ({ message, pendingIndex, pendingAmount }) => {
        set({ faz3aAlert: { message, pendingIndex, pendingAmount } });
      });

      newSocket.on('vibrate', () => { 
        if (navigator.vibrate) navigator.vibrate([200, 100, 200]); 
      });

      newSocket.on('laylatul_qadr_bonus', () => {
        set({ showLaylatulQadr: true });
        setTimeout(() => set({ showLaylatulQadr: false }), 3000);
      });
    }

    set({ socket: newSocket });
  },

  claimHost: (token, callback) => {
    const { socket } = get();
    if (socket) {
      socket.emit('claim_host', { token }, (response) => {
        if (response.success) {
          set({ isYouHost: true, isHostClaimed: true });
        }
        if (callback) callback(response);
      });
    }
  },

  disconnect: () => {
    const { socket } = get();
    if (socket) socket.close();
    set({ socket: null, connectionStatus: 'disconnected' });
  },

  // Game Control Actions
  startGame: () => {
    const { socket } = get();
    if (socket) {
      socket.emit('start_game');
      socket.emit('next_day', { day: 1 });
    }
  },

  nextDay: () => {
    const { socket, gameState } = get();
    if (socket) {
      socket.emit('next_day', { day: gameState.currentDay + 1 });
    }
  },

  jumpToMajlis: () => {
    const { socket } = get();
    if (socket) socket.emit('next_day', { day: 31 });
  },

  joinGame: (name, avatar) => {
    const { socket } = get();
    if (socket) {
      socket.emit('join_game', { name, avatar }, (response) => {
        if (response.success) {
          set({ player: response.player });
          localStorage.setItem('eidFarhaPlayerId', response.player.id);
        } else {
          alert(response.message);
        }
      });
    }
  },

  submitAnswer: (choice) => {
    const { socket, player } = get();
    if (socket && player) {
      set({ feedback: { isCorrect: null, id: Date.now() } });
      setTimeout(() => set({ feedback: null }), 800);
      socket.emit('submit_answer', { playerId: player.id, choice });
    }
  }
}));
