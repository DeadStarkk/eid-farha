import React from 'react';
import { Settings } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

function HostLobby({ onOpenEditor }) {
    const { players, startGame } = useGameStore();
    return (
        <div className="screen-content">
            <div className="glass-panel text-center">
                <button className="btn-editor-trigger" onClick={onOpenEditor}>
                    <Settings size={20} />
                </button>
                
                <h1 className="text-gradient">مجلس فرحة العيد 🌙</h1>
                <div className="lobby-info">
                    <p className="game-code">رمز الدخول: <span className="text-gold">EID24</span></p>
                    <p className="player-count">الضيوف الموجودين: {players.length}</p>
                </div>

                <div className="players-grid-lobby">
                    {players.map(player => (
                        <div key={player.id} className="lobby-player-card animate-pop">
                            <img src={player.avatar} alt={player.name} className="avatar avatar-hero" style={{ borderColor: player.color }} />
                            <p className="mt-1 fw-bold">{player.name}</p>
                        </div>
                    ))}
                    {players.length === 0 && <p className="text-dim mt-4">بانتظار وصول الضيوف...</p>}
                </div>

                {players.length > 0 && (
                    <button className="btn btn-hero mt-4" onClick={startGame}>
                        ابدأ المجلس 🎉
                    </button>
                )}
            </div>
        </div>
    );
}

export default HostLobby;
