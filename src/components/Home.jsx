import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Users } from 'lucide-react';

import { getBackgroundStyle } from '../utils/backgrounds';

function Home() {
  const navigate = useNavigate();
  const backgroundStyle = getBackgroundStyle('waiting', true);

  return (
    <div className="app-container" style={backgroundStyle}>
      <div className="screen-content">
        <div className="glass-panel panel-narrow" style={{ maxWidth: '600px' }}>
          <div className="animate-float mb-1">
            <Sparkles size={48} color="var(--gold)" />
          </div>
          <h1 className="text-gradient text-lg">فرحة العيد</h1>
          <p className="text-body-lg mb-2 text-subtle">
            تحدي اجتماعي تفاعلي يجمع العائلة!
          </p>

          <div className="flex-col gap-1 mt-2">
            <button className="btn flex-row-center gap-05" onClick={() => navigate('/host')}>
              <Sparkles size={20} />
              إنشاء مجلس جديد (الشاشة الكبيرة)
            </button>
            
            <button className="btn btn-outline-gold flex-row-center gap-05" onClick={() => navigate('/player')}>
              <Users size={20} />
              الانضمام كلاعب (الجوال)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
