import React from 'react';

function PlayerTrivia({ player, gameState, onAnswer }) {
    const hasAnswered = gameState.answeredPlayers?.includes(player.id);
    const isLocked = gameState.isLocked || hasAnswered;
    const isDanger = gameState.timeLeft <= 5;

    return (
        <div className="glass-panel w-full">
            <h3 className="text-gradient mb-1">أجب بسرعة! ⚡</h3>

            <div className="flex-row-center mb-2">
                <div className={`timer-badge ${isDanger ? 'timer-badge-danger' : 'timer-badge-normal'}`}>
                    {gameState.timeLeft} ثانية
                </div>
            </div>

            <div className="flex-col gap-1">
                {gameState.currentQuestion?.options.map((opt, i) => (
                    <button
                        key={i}
                        className="btn trivia-answer-btn"
                        disabled={isLocked}
                        onClick={() => onAnswer(opt)}
                        style={{
                            background: hasAnswered ? 'rgba(255,255,255,0.1)' : 'var(--primary)',
                            opacity: isLocked ? 0.7 : 1,
                            cursor: isLocked ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {opt}
                    </button>
                ))}
            </div>

            {hasAnswered && !gameState.isLocked && (
                <div className="mt-2 text-center text-gold">
                    <h3>تم استلام إجابتك! 👍</h3>
                    <p>انتظر حتى ينتهي الوقت...</p>
                </div>
            )}
        </div>
    );
}

export default PlayerTrivia;
