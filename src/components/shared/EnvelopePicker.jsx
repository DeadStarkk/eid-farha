import React from 'react';
import { Gift } from 'lucide-react';

const ENVELOPE_COLORS = ['#FFD700', '#4CAF50', '#F44336'];

function EnvelopePicker({ envelopes, onChoose, disabled }) {
    return (
        <div className="grid-auto-80">
            {envelopes.map((env, idx) => {
                const colorIndex = parseInt(env.id.split('-')[1]) || 0;
                return (
                    <button
                        key={env.id}
                        onClick={() => onChoose && onChoose(env, idx)}
                        disabled={disabled}
                        className="envelope-btn"
                    >
                        <div className="gift-envelope envelope-lg" style={{ background: ENVELOPE_COLORS[colorIndex % ENVELOPE_COLORS.length] }}>
                            <Gift size={32} color="black" />
                        </div>
                    </button>
                );
            })}
        </div>
    );
}

export { ENVELOPE_COLORS };
export default EnvelopePicker;
