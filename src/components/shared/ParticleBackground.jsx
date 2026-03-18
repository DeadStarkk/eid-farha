import React from 'react';

function ParticleBackground() {
    return (
        <div className="particle-container">
            {[...Array(30)].map((_, i) => (
                <div
                    key={i}
                    className="particle"
                    style={{
                        left: `${Math.random() * 100}%`,
                        width: `${Math.random() * 4 + 1}px`,
                        height: `${Math.random() * 4 + 1}px`,
                        animationDuration: `${Math.random() * 15 + 10}s`,
                        animationDelay: `${Math.random() * 10}s`,
                        opacity: Math.random() * 0.3
                    }}
                />
            ))}
        </div>
    );
}

export default ParticleBackground;
