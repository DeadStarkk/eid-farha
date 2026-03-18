import React, { useState, useEffect } from 'react';
import { Brain, Coins, Gift, Info } from 'lucide-react';

const RulesCarousel = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const slides = [
        { icon: <Brain size={48} className="text-gold" />, title: "سباق الـ 30 ليلة 🌙", text: "أجب على الأسئلة اليومية بسرعة لتجمع أكبر قدر من النقاط" },
        { icon: <Coins size={48} className="text-silver" />, title: "نظام الفزعة ✨", text: "نقاطك ترفع مستوى الفزعة عندك (المشاغب، الابن البار، الحفيد المفضل)" },
        { icon: <Gift size={48} className="text-primary" />, title: "وقت العيدية 🎁", text: "في المجلس، الفزعة تنبهك إذا كان الظرف فيه عيدية بسيطة وتساعدك تغيره!" }
    ];

    useEffect(() => {
        const timer = setInterval(() => { setCurrentSlide(prev => (prev + 1) % slides.length); }, 5000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="carousel-container">
            <div className="carousel-track" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
                {slides.map((slide, i) => (
                    <div key={i} className="carousel-slide">
                        <div className="animate-float text-lg">{slide.icon}</div>
                        <h3 className="text-gradient m-0 text-subtitle">{slide.title}</h3>
                        <p className="text-body m-0" style={{ lineHeight: '1.6' }}>{slide.text}</p>
                    </div>
                ))}
            </div>
            <div className="carousel-dots">
                {slides.map((_, i) => (
                    <div key={i} onClick={() => setCurrentSlide(i)} className={`carousel-dot ${currentSlide === i ? 'carousel-dot-active' : 'carousel-dot-inactive'}`} />
                ))}
            </div>
        </div>
    );
};

function PlayerWaiting() {
    return (
        <div className="glass-panel text-center panel-narrow">
            <div className="rules-section">
                <div className="flex-row-center gap-05 rules-header">
                    <Info size={20} className="text-gold" />
                    <h4 className="m-0 text-subtle">قواعد المجلس</h4>
                </div>
                <RulesCarousel />
            </div>

            <div className="waiting-section">
                <p className="text-dim">بانتظار انطلاق السباق... ⏳</p>
                <div className="loading-spinner"></div>
            </div>
        </div>
    );
}

export default PlayerWaiting;
