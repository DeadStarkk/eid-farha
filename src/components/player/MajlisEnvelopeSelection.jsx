import React from 'react';
import { Gift } from 'lucide-react';
import FazaAlert from '../shared/FazaAlert';
import { useGameStore } from '../../store/gameStore';
import LottieAvatar from '../shared/LottieAvatar';

const ENVELOPE_COLORS = ['#FFD700', '#4CAF50', '#F44336'];

function MajlisEnvelopeSelection() {
    const { player, gameState, socket, faz3aAlert, setFaz3aAlert, isSelectionPending, setIsSelectionPending } = useGameStore();

    if (!gameState.relativesData || gameState.selectedRelativeIndex === null) return null;

    const currentRelative = gameState.relativesData[gameState.selectedRelativeIndex];

    const confirmFaz3a = () => {
        socket?.emit('confirm_faz3a', { playerId: player.id, envelopeIndex: faz3aAlert.pendingIndex });
        setFaz3aAlert(null);
    };

    const cancelFaz3a = () => {
        socket?.emit('cancel_faz3a', { playerId: player.id });
        setFaz3aAlert(null);
        setIsSelectionPending(false);
    };

    return (
        <div className="flex-col gap-15">
            <div className="relative-visit-card">
                <LottieAvatar
                    lottiePath={currentRelative.lottiePath}
                    staticImage={currentRelative.image}
                    className="avatar avatar-profile avatar-gold"
                />
                <div>
                    <h3 className="m-0 text-subtitle">زيارة {currentRelative.name}</h3>
                    <p className="text-sm mt-05 text-subtle">{currentRelative.personality}</p>
                </div>
            </div>

            {faz3aAlert ? (
                <FazaAlert alert={faz3aAlert} onConfirm={confirmFaz3a} onCancel={cancelFaz3a} />
            ) : (
                <>
                    <p>اختر أحد الأظرف للحصول على العيدية:</p>
                    <div className="grid-auto-80 mt-1">
                        {currentRelative.availableEnvelopes.map((env, idx) => (
                            <button
                                key={env.id}
                                onClick={() => {
                                    if (faz3aAlert || isSelectionPending) return;
                                    const amt = env.amount;
                                    const maxPossible = Math.max(...currentRelative.availableEnvelopes.map(e => e.amount));

                                    if (amt < maxPossible && player.faz3aUsesLeft > 0) {
                                        socket?.emit('trigger_haptic', { playerId: player.id });
                                        setFaz3aAlert({
                                            message: currentRelative?.hint || "متاكد؟ القريب يلمح لك تغير رايك! 😉",
                                            pendingIndex: idx,
                                            pendingAmount: amt
                                        });
                                        return;
                                    }
                                    setIsSelectionPending(true);
                                    socket?.emit('choose_envelope', { playerId: player.id, envelopeIndex: idx });
                                }}
                                className="envelope-btn"
                            >
                                <div className="gift-envelope envelope-lg" style={{ background: ENVELOPE_COLORS[(parseInt(env.id.split('-')[1]) || 0) % ENVELOPE_COLORS.length] }}>
                                    <Gift size={32} color="black" />
                                </div>
                            </button>
                        ))}
                    </div>
                    <button className="btn btn-ghost btn-mt-2" onClick={() => socket?.emit('select_relative', null)}>
                        تغيير القريب ⬅️
                    </button>
                </>
            )}
        </div>
    );
}

export default MajlisEnvelopeSelection;
