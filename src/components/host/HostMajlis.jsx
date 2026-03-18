import React from 'react';
import { Gift } from 'lucide-react';
import Confetti from 'react-confetti';
import DramaticReveal from './DramaticReveal';
import MajlisSidebar from './MajlisSidebar';
import LottieAvatar from '../shared/LottieAvatar';
import CalligraphySpeechBubble from '../shared/CalligraphySpeechBubble';

const ENVELOPE_COLORS = ['#FFD700', '#4CAF50', '#F44336'];

function HostMajlis({ players, gameState, flyingMoney, isTense, revealState }) {
    const activePlayer = players[gameState.activePlayerIndex];
    const selectedRelative = gameState.selectedRelativeIndex !== null ? gameState.relativesData[gameState.selectedRelativeIndex] : null;

    console.log("HostMajlis render, revealState:", revealState);
    return (
        <div className="screen-content screen-content-full">
            {revealState && (
                <>
                    {console.log("Rendering DramaticReveal with:", revealState)}
                    <DramaticReveal 
                        playerName={revealState.playerName} 
                        amount={revealState.amount} 
                        relativeIndex={revealState.relativeIndex} 
                    />
                </>
            )}
            {flyingMoney.length > 0 && <Confetti recycle={false} numberOfPieces={200} gravity={0.3} />}

            {flyingMoney.map(m => (
                <div key={m.id} className="flying-money">+{m.amount} ⃁</div>
            ))}

            <div className="majlis-grid">
                {/* Players Sidebar */}
                <MajlisSidebar players={players} activePlayerIndex={gameState.activePlayerIndex} />

                {/* Main Majlis Stage */}
                <div className="glass-panel majlis-stage">
                    <div className="text-center">
                        <h1 className="text-gradient majlis-title">مجلس العيدية 🌙</h1>
                        {activePlayer && (
                            <div className="flex-row-center gap-1 mb-2">
                                <img src={activePlayer.avatar} alt={activePlayer.name} className="avatar avatar-50 avatar-gold" />
                                <h2 className="m-0">دور <span className="text-gold">{activePlayer.name}</span> لاختيار العيدية</h2>
                            </div>
                        )}
                    </div>

                    <div className="relatives-list">
                        {gameState.relativesData?.map((r, idx) => {
                            const isSelected = gameState.selectedRelativeIndex === idx;
                            const hasEnvelopes = r.availableEnvelopes.length > 0;
                            // Show hint bubble if this relative is selected or if a "tense" moment is happening
                            const showHint = isSelected || (isTense && isSelected);

                            return (
                                <div
                                    key={idx}
                                    className={`horizontal-premium-card card-glow ${isSelected ? 'active' : ''}`}
                                    style={{
                                        opacity: hasEnvelopes ? 1 : 0.4,
                                        filter: hasEnvelopes ? 'none' : 'grayscale(1)',
                                        borderColor: isSelected ? 'var(--gold)' : 'rgba(255,255,255,0.1)',
                                        boxShadow: isSelected ? '0 0 30px rgba(255, 215, 0, 0.3)' : 'none',
                                        position: 'relative',
                                        overflow: 'visible' // Allow bubble to overflow
                                    }}
                                >
                                    <CalligraphySpeechBubble 
                                        message={r.hint} 
                                        isVisible={showHint} 
                                        position="top" 
                                    />
                                    <LottieAvatar 
                                        lottiePath={r.lottiePath} 
                                        staticImage={r.image} 
                                        className="card-bg-image"
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '100%',
                                            zIndex: 0,
                                            opacity: 0.6
                                        }}
                                    />
                                    <div className="card-content" style={{ position: 'relative', zIndex: 1 }}>
                                        <div className="card-info">
                                            <h3 className="card-name">{r.name}</h3>
                                            <p className="card-personality">{r.personality}</p>
                                        </div>

                                        <div className="envelope-row">
                                            {r.availableEnvelopes.map((env, envIdx) => {
                                                const colorIndex = parseInt(env.id.split('-')[1]) || 0;
                                                return (
                                                    <div
                                                        key={env.id}
                                                        className="gift-envelope animate-float"
                                                        style={{
                                                            animationDelay: `${envIdx * 0.2}s`,
                                                            background: ENVELOPE_COLORS[colorIndex % ENVELOPE_COLORS.length]
                                                        }}
                                                    >
                                                        <Gift size={20} color="black" />
                                                    </div>
                                                );
                                            })}
                                            {r.availableEnvelopes.length === 0 && (
                                                <div className="empty-envelopes">بحت العيديات! 💸</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {selectedRelative && (
                        <div className="glass-panel spotlight visit-banner">
                            <h2 className="text-gold m-0">{activePlayer?.name} يزور {selectedRelative.name}...</h2>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default HostMajlis;
