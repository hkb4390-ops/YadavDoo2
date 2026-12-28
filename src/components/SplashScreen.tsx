import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 900;
    let rafId: number;
    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(onComplete, 300);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div className={`hd-splash ${exiting ? 'hd-leave' : ''}`}>
      <div className="hd-splash-foot uppercase tracking-widest">
        AppX All • Unified Portal
      </div>
      <div className="hd-splash-mid">
        <div className="hd-splash-logo">
          <div className="hd-ring" />
          <div className="hd-ring hd-ring2" />
          <img src="/assets/aistudio/hrry-logo_20a2e5c1.png" alt="AppX All" />
        </div>
        <h1>AppX All</h1>
        <p>2,400+ APPS • ONE PORTAL</p>
        <div className="hd-splash-bar">
          <div style={{ width: `${progress}%` }} />
        </div>
        <small>LOADING APP DIRECTORY • {progress}%</small>
      </div>
      <div className="hd-splash-foot">
        Crafted for Students • AppX All
      </div>
    </div>
  );
};
