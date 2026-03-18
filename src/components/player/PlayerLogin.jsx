import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';

const PREMADE_AVATARS = [
    '/avatars/avatar-1.webp', '/avatars/avatar-2.webp', '/avatars/avatar-3.webp',
    '/avatars/avatar-4.webp', '/avatars/avatar-5.webp', '/avatars/avatar-6.webp',
    '/avatars/avatar-7.webp', '/avatars/avatar-8.webp', '/avatars/avatar-9.webp'
];

function PlayerLogin({ backgroundStyle }) {
    const { joinGame, connectionStatus } = useGameStore();
    const isJoining = connectionStatus === 'connecting';
    const [name, setName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(PREMADE_AVATARS[0]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim() || isJoining) return;
        joinGame(name, selectedAvatar);
    };

    return (
        <div className="app-container" style={backgroundStyle}>
            <div className="screen-content">
                <div className="glass-panel panel-narrow">
                    <h2>تسجيل الدخول</h2>
                    <form onSubmit={handleSubmit} className="flex-col gap-1">
                        <input
                            type="text"
                            placeholder="اسمك الكريم؟"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="input-base"
                        />

                        <div className="mt-05">
                            <p className="mb-1 text-right">اختر شخصيتك:</p>
                            <div className="avatar-selector-grid">
                                {PREMADE_AVATARS.map((url, idx) => (
                                    <img
                                        key={idx}
                                        src={url}
                                        alt={`Avatar ${idx + 1}`}
                                        onClick={() => setSelectedAvatar(url)}
                                        className={`avatar-picker ${selectedAvatar === url ? 'avatar-picker-selected' : 'avatar-picker-unselected'}`}
                                    />
                                ))}
                            </div>
                        </div>

                        <button className="btn mt-1" type="submit" disabled={isJoining}>
                            {isJoining ? 'جاري الدخول...' : 'دخول المجلس'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default PlayerLogin;
