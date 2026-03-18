import React from 'react';
import DOMPurify from 'dompurify';
import { useGameStore } from '../../store/gameStore';

function PlayerHeader() {
    const { player, players, showMiniLeaderboard, setShowMiniLeaderboard } = useGameStore();

    if (!player) return null;

    const sortedPlayers = [...players].sort((a, b) => b.points - a.points);
    const playerRank = sortedPlayers.findIndex(p => p.id === player.id) + 1;

    return (
        <div className="player-header">
            <div className="flex-row gap-05">
                <img src={player.avatar} alt="Me" className="avatar avatar-sm" />
                <span>{DOMPurify.sanitize(player.name)}</span>
            </div>
            <div className="flex-row gap-08">
                <span className="rank-badge" onClick={() => setShowMiniLeaderboard(!showMiniLeaderboard)}>
                    المركز #{playerRank}
                </span>
                <span className="header-divider">|</span>
                <span className="text-gold">{player.points} pts</span>
                <span className="header-divider">|</span>
                <span className="text-gold">{player.wallet} ⃁</span>
            </div>
        </div>
    );
}

export default PlayerHeader;
