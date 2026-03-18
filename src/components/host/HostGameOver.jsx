import React from 'react';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { Trophy, Share2, Medal, RefreshCw } from 'lucide-react';

function HostGameOver({ players, onRestart }) {
    const { width, height } = useWindowSize();
    const sortedPlayers = [...players].sort((a, b) => b.wallet - a.wallet);
    const top3 = sortedPlayers.slice(0, 3);
    const others = sortedPlayers.slice(3);

    const handleShare = () => {
        const text = `🏆 نتائج فرحة العيد 🏆\n\n` + 
            sortedPlayers.map((p, i) => `${i + 1}. ${p.name}: ${p.wallet} ⃁`).join('\n') + 
            `\n\nعيدكم مبارك! 🎉`;
        
        navigator.clipboard.writeText(text);
        alert('تم نسخ النتائج! شاركها مع العائلة 📱');
    };

    return (
        <div className="screen-content screen-content-full">
            <Confetti width={width} height={height} numberOfPieces={200} gravity={0.1} />
            
            <div className="glass-panel text-center panel-lobby">
                <h1 className="text-gradient gameover-title">عيدكم مبارك! 🎉</h1>
                <p className="gameover-subtitle">انتهى مجلسنا لهذا العام، وهذه حصيلة العيديات:</p>

                {/* Podium Section */}
                <div className="podium-container">
                    {top3.map((p, i) => {
                        const rank = i + 1;
                        // Map rank to podium order: 2 (left), 1 (center), 3 (right)
                        const orderClass = rank === 1 ? 'podium-1' : rank === 2 ? 'podium-2' : 'podium-3';
                        
                        return (
                            <div key={p.id} className={`podium-item ${orderClass}`}>
                                <div className="podium-avatar-container">
                                    <img src={p.avatar} alt={p.name} className={`avatar ${rank === 1 ? 'avatar-profile' : 'avatar-xxl'} avatar-gold`} />
                                    {rank === 1 && <Trophy className="podium-trophy text-gold" size={40} />}
                                    {rank === 2 && <Medal className="podium-trophy text-silver" size={32} />}
                                    {rank === 3 && <Medal className="podium-trophy text-bronze" size={32} />}
                                </div>
                                <h2 className="mb-0 text-gold">{p.name}</h2>
                                <div className="podium-base">
                                    {rank}
                                </div>
                                <div className="podium-score">{p.wallet} ⃁</div>
                            </div>
                        );
                    })}
                </div>

                {/* Remaining Players List */}
                {others.length > 0 && (
                    <div className="gameover-remaining">
                        <p className="gameover-remaining-title">بقية المشاركين ✨</p>
                        <div className="grid-2col gap-1">
                            {others.map((p, i) => (
                                <div key={p.id} className="gameover-row gameover-row-other">
                                    <div className="gameover-rank">#{i + 4}</div>
                                    <img src={p.avatar} alt={p.name} className="avatar avatar-md" />
                                    <h3 className="flex-1 text-right mb-0">{p.name}</h3>
                                    <div className="gameover-wallet">{p.wallet} ⃁</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="gameover-actions">
                    <button className="btn btn-outline-gold flex-row gap-05" onClick={handleShare}>
                        <Share2 size={20} />
                        نشر النتائج
                    </button>
                    <button className="btn btn-blue flex-row gap-05" onClick={onRestart}>
                        <RefreshCw size={20} />
                        مجلس جديد
                    </button>
                </div>
            </div>
        </div>
    );
}

export default HostGameOver;
