import React from 'react';
import { Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

function MajlisRelativeSelection() {
    const { gameState, socket } = useGameStore();
    return (
        <div className="flex-col gap-15">
            <p className="text-body-lg">من تبي تزور أول؟</p>
            <div className="flex-col gap-1 w-full">
                {gameState.relativesData?.map((r, idx) => {
                    const hasEnvelopes = r.availableEnvelopes.length > 0;
                    return (
                        <button
                            key={idx}
                            className={`horizontal-premium-card card-glow relative-card-compact ${hasEnvelopes ? 'active' : ''}`}
                            disabled={!hasEnvelopes}
                            onClick={() => socket?.emit('select_relative', idx)}
                            style={{
                                backgroundImage: `url(${r.image})`,
                                opacity: hasEnvelopes ? 1 : 0.5,
                                cursor: hasEnvelopes ? 'pointer' : 'not-allowed',
                                border: `1px solid ${hasEnvelopes ? 'rgba(255, 215, 0, 0.3)' : 'rgba(255,255,255,0.1)'}`
                            }}
                        >
                            <div className="card-content">
                                <div className="card-info text-right">
                                    <h3 className="card-name" style={{ fontSize: '1.3rem' }}>{r.name}</h3>
                                    <span className="text-xxs text-subtle">
                                        {hasEnvelopes ? `${r.availableEnvelopes.length} ظرف باقية` : 'بحت!'}
                                    </span>
                                </div>
                                {hasEnvelopes && (
                                    <div className="sparkle-badge">
                                        <Sparkles size={18} />
                                    </div>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

export default MajlisRelativeSelection;
