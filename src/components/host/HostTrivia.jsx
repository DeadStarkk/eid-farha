import React from 'react';
import Leaderboard from '../shared/Leaderboard';
import { useGameStore } from '../../store/gameStore';

function HostTrivia() {
    const { players, gameState, nextDay, jumpToMajlis } = useGameStore();
    
    const isCorrect = (opt) => gameState.isLocked && opt === gameState.currentQuestion?.a;
    const isDanger = gameState.timeLeft <= 5;

    return (
        <div className="screen-content screen-content-full">
            <div className="glass-panel panel-trivia">
                <div className="flex-row-between mb-2">
                    <h2 className="text-gradient">
                        {gameState.status === 'day_trivia' && `اليوم ${gameState.currentDay}`}
                        {gameState.status === 'night_trivia' && `الليلة ${gameState.currentDay} (العشر الأواخر 🌙)`}
                        {gameState.status === 'fitr_trivia' && 'تحدي الفطر السريع ⚡'}
                    </h2>
                    <div>
                        <button className="btn btn-ml" onClick={nextDay}>التالي</button>
                        <button className="btn btn-silver" onClick={jumpToMajlis}>تخطي للمجلس &gt;&gt;</button>
                    </div>
                </div>

                <div className="flex-col gap-2">
                    <div className="grid-trivia">
                        <div className="trivia-section text-right">
                            <h3 className="trivia-question-text">{gameState.currentQuestion?.q || 'بانتظار السؤال...'}</h3>
                            <div className="grid-2col">
                                {gameState.currentQuestion?.options.map((opt, i) => (
                                    <div key={i} className={`trivia-option ${isCorrect(opt) ? 'trivia-option-correct' : ''}`}>
                                        <div className="flex-row-between">
                                            <span>{opt}</span>
                                            {isCorrect(opt) && <span>✅</span>}
                                        </div>

                                        {gameState.isLocked && (
                                            <div className="flex-wrap gap-05 mt-05">
                                                {players.filter(p => gameState.playerChoices[p.id] === opt).map(p => (
                                                    <div key={p.id} className="trivia-voter">
                                                        <img src={p.avatar} alt={p.name} className="avatar avatar-xs" style={{ border: `2px solid ${p.color}` }} />
                                                        <span className="text-tiny">{p.name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="trivia-section flex-col-center">
                            <div className={`timer-circle ${isDanger ? 'timer-danger' : 'timer-normal'}`}>
                                {gameState.timeLeft}
                            </div>
                            <p className="timer-label">الوقت المتبقي</p>
                        </div>
                    </div>

                    <Leaderboard players={players} gameState={gameState} />
                </div>
            </div>
        </div>
    );
}

export default HostTrivia;
