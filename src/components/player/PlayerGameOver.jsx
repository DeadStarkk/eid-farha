import React from 'react';
import { Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

function PlayerGameOver() {
    const { player } = useGameStore();
    if (!player) return null;
    return (
        <div className="glass-panel text-center">
            <h1 className="text-gradient">عيدكم مبارك! 🌙🎉</h1>
            <p>لقد جمعت {player.wallet} ⃁ عيدية</p>
            <div className="mt-2">
                <Sparkles size={48} className="text-gold" />
            </div>
        </div>
    );
}

export default PlayerGameOver;
