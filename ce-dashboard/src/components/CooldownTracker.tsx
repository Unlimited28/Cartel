import React, { useState, useEffect } from 'react';
import { theme } from '../theme';
import type { UserCooldowns } from '../types/api';
import { RefreshCcw } from 'lucide-react';
import { fetchUser } from '../api/cartelApi';

interface CooldownTrackerProps {
  cooldowns?: UserCooldowns;
  apiKey: string;
}

const CooldownTracker: React.FC<CooldownTrackerProps> = ({ cooldowns: initialCooldowns, apiKey }) => {
  const [cooldowns, setCooldowns] = useState(initialCooldowns);
  const [now, setNow] = useState(Math.floor(Date.now() / 1000));

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const refresh = async () => {
    const data = await fetchUser(apiKey, ['cooldowns']);
    if (data?.cooldowns) {
      setCooldowns(data.cooldowns);
    }
  };

  const formatTime = (timestamp: number) => {
    const diff = timestamp - now;
    if (diff <= 0) return 'READY';

    const mins = Math.floor(diff / 60);
    const secs = diff % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = (timestamp: number) => {
    const diff = timestamp - now;
    if (diff <= 0) return theme.highlight;
    if (diff < 1800) return theme.gold;
    return theme.red;
  };

  return (
    <div style={{ maxWidth: '800px', margin: '60px auto 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: theme.gold, margin: 0 }}>ACTIVE COOLDOWNS</h2>
        <button onClick={refresh} style={{ backgroundColor: 'transparent', border: `1px solid ${theme.accent}`, color: theme.accent, padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontFamily: theme.font, fontSize: '0.7rem' }}>
          <RefreshCcw size={14} /> REFRESH
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        <CooldownCard label="DRUG COOLDOWN" timestamp={cooldowns?.drugCooldown ?? 0} timeStr={formatTime(cooldowns?.drugCooldown ?? 0)} color={getTimerColor(cooldowns?.drugCooldown ?? 0)} />
        <CooldownCard label="MEDICAL COOLDOWN" timestamp={cooldowns?.medicalCooldown ?? 0} timeStr={formatTime(cooldowns?.medicalCooldown ?? 0)} color={getTimerColor(cooldowns?.medicalCooldown ?? 0)} />
        <CooldownCard label="JOB COOLDOWN" timestamp={cooldowns?.jobCooldown ?? 0} timeStr={formatTime(cooldowns?.jobCooldown ?? 0)} color={getTimerColor(cooldowns?.jobCooldown ?? 0)} />
      </div>
    </div>
  );
};

const CooldownCard = ({ label, timeStr, color }: { label: string, timestamp: number, timeStr: string, color: string }) => (
  <div style={{ backgroundColor: theme.panel, padding: '30px', border: `1px solid ${theme.border}`, textAlign: 'center', borderRadius: '4px' }}>
    <div style={{ color: theme.muted, fontSize: '0.7rem', marginBottom: '10px' }}>{label}</div>
    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: color }}>{timeStr}</div>
  </div>
);

export default CooldownTracker;
