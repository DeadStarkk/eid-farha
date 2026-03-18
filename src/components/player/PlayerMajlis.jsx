import React from 'react';
import MajlisRelativeSelection from './MajlisRelativeSelection';
import MajlisEnvelopeSelection from './MajlisEnvelopeSelection';
import { useGameStore } from '../../store/gameStore';

function PlayerMajlis() {
    const { player, players, gameState, socket, faz3aAlert, setFaz3aAlert, isSelectionPending, setIsSelectionPending } = useGameStore();

    if (!player) return null;
    
    const activePlayer = players[gameState.activePlayerIndex] || {};
    const isMyTurn = activePlayer.id === player.id;

    if (!isMyTurn) {
        return (
            <div className="glass-panel text-center">
                <h3>راقب الشاشة الكبيرة</h3>
                <p>بانتظار دورك في المجلس يا {player.name}...</p>
                <div className="mt-2 flex-row-center">
                    <div className="animate-float waiting-turn-circle">
                        {activePlayer.avatar && <img src={activePlayer.avatar} alt="Active" className="avatar avatar-hero" />}
                        <p className="mt-1 fw-bold">دور {activePlayer.name || "أحد الضيوف"}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-panel text-center">
            <h2 className="text-gradient">جاء دورك! 🌙</h2>

            {gameState.selectedRelativeIndex === null ? (
                <MajlisRelativeSelection />
            ) : (
                <MajlisEnvelopeSelection />
            )}
        </div>
    );
}

export default PlayerMajlis;

