import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';

function HostLogin() {
    const [token, setToken] = useState('');
    const [status, setStatus] = useState('idle'); // idle, loading, error
    const [message, setMessage] = useState('');
    const { claimHost } = useGameStore();

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!token.trim()) return;

        setStatus('loading');
        claimHost(token, (response) => {
            if (response.success) {
                setStatus('idle');
            } else {
                setStatus('error');
                setMessage(response.message || 'فشل التحقق من الرمز');
            }
        });
    };

    return (
        <div className="screen-content screen-content-full flex-row-center">
            <div className="glass-panel panel-login text-center animate-in-up" style={{ maxWidth: '400px' }}>
                <div className="avatar-gold mx-auto mb-2 flex-row-center" style={{ width: '80px', height: '80px', borderRadius: '50%' }}>
                    <ShieldCheck size={40} className="text-gold" />
                </div>
                
                <h2 className="text-gradient">مدخل المضيف 🔑</h2>
                <p className="text-muted mb-2">يرجى إدخال رمز الإدارة لبدء إدارة مجلس العيد</p>

                <form onSubmit={handleSubmit} className="flex-col gap-1">
                    <div className="input-group">
                        <input
                            type="password"
                            placeholder="رمز الدخول (ADMIN_TOKEN)"
                            value={token}
                            onChange={(e) => setToken(e.target.value)}
                            className="input-field text-center"
                            autoFocus
                        />
                    </div>

                    {status === 'error' && (
                        <div className="text-red flex-row-center gap-05 animate-shake">
                            <AlertCircle size={16} />
                            <span>{message}</span>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        className={`btn btn-gold w-100 ${status === 'loading' ? 'loading' : ''}`}
                        disabled={status === 'loading'}
                    >
                        {status === 'loading' ? 'جاري التحقق...' : 'دخول المجلس'}
                    </button>
                </form>

                <div className="mt-2 text-xs text-muted">
                    <Lock size={12} className="inline-block mr-05" />
                    جلسة مشفرة وآمنة
                </div>
            </div>
        </div>
    );
}

export default HostLogin;
