import React from 'react';

function PlayerOverlays({ feedback, showLaylatulQadr, scorePopup }) {
    return (
        <>
            {/* Feedback Flash Overlay */}
            {feedback && (
                <div className={`feedback-overlay ${feedback.isCorrect ? 'feedback-overlay-correct' : 'feedback-overlay-incorrect'}`}>
                    <div className="feedback-emoji">
                        {feedback.isCorrect ? '✅' : '❌'}
                    </div>
                </div>
            )}

            {/* Laylatul Qadr Bonus Overlay */}
            {showLaylatulQadr && (
                <div className="laylatul-qadr-overlay">
                    <div className="golden-particles"></div>
                    <h1 className="laylatul-text">ليلة القدر! ✨</h1>
                    <div className="laylatul-points">+1000 نقطة! 🏆</div>
                </div>
            )}

            {/* Score Popup Notification */}
            {scorePopup && (
                <div className="score-popup-container" key={scorePopup.id}>
                    <div className="score-popup">
                        {scorePopup.points}
                    </div>
                </div>
            )}
        </>
    );
}

export default PlayerOverlays;
