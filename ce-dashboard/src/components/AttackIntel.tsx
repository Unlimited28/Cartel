import React, { useState } from 'react';
import { theme } from '../theme';
import type { BattleStats } from '../types/api';
import { fetchUser } from '../api/cartelApi';
import { History } from 'lucide-react';

interface AttackIntelProps {
  myStats?: BattleStats;
  apiKey: string;
}

interface TargetRecord {
  id: number;
  name: string;
  stats: BattleStats;
  winPct: number;
  timestamp: number;
}

const AttackIntel: React.FC<AttackIntelProps> = ({ myStats, apiKey }) => {
  const [targetId, setTargetId] = useState('');
  const [targetStats, setTargetStats] = useState<BattleStats | null>(null);
  const [targetName, setTargetName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<TargetRecord[]>(() => {
    const saved = localStorage.getItem('ce_intel_history');
    return saved ? JSON.parse(saved) : [];
  });

  const calculateWinPct = (me: BattleStats, them: BattleStats) => {
    const myPower = me.strength + me.defence + me.agility + me.accuracy;
    const theirPower = them.strength + them.defence + them.agility + them.accuracy;

    if (myPower === 0 && theirPower === 0) return 50;
    return (myPower / (myPower + theirPower)) * 100;
  };

  const getRecommendation = (pct: number) => {
    if (pct >= 65) return { label: 'ATTACK', color: theme.highlight };
    if (pct >= 45) return { label: 'CAUTION', color: theme.gold };
    return { label: 'AVOID', color: theme.red };
  };

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(''), 4000);
  };

  const analyze = async (id: string) => {
    if (!id || !myStats) return;
    setLoading(true);
    const data = await fetchUser(apiKey, ['basic', 'battle_stats'], parseInt(id));
    if (data?.battle_stats && data?.basic) {
      const pct = calculateWinPct(myStats, data.battle_stats);
      setTargetStats(data.battle_stats);
      setTargetName(data.basic.name);

      const newRecord: TargetRecord = {
        id: data.basic.userId,
        name: data.basic.name,
        stats: data.battle_stats,
        winPct: pct,
        timestamp: Date.now()
      };

      const updatedHistory = [newRecord, ...history.filter(h => h.id !== newRecord.id)].slice(0, 10);
      setHistory(updatedHistory);
      localStorage.setItem('ce_intel_history', JSON.stringify(updatedHistory));
    } else {
      showError('Target not found.');
    }
    setLoading(false);
  };

  const winPct = (myStats && targetStats) ? calculateWinPct(myStats, targetStats) : null;
  const rec = winPct !== null ? getRecommendation(winPct) : null;

  return (
    <div style={{ maxWidth: '800px', margin: '60px auto 0' }}>
      <h2 style={{ color: theme.gold, marginBottom: '20px' }}>ATTACK INTEL CALCULATOR</h2>

      <div style={{ backgroundColor: theme.panel, padding: '30px', border: `1px solid ${theme.border}`, marginBottom: '30px' }}>
        <div style={{ color: theme.muted, fontSize: '0.8rem', marginBottom: '10px' }}>TARGET PLAYER ID</div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            placeholder="9823"
            style={{ flex: 1, padding: '12px', backgroundColor: '#000', border: `1px solid ${theme.border}`, color: theme.gold, outline: 'none', fontFamily: theme.font }}
          />
          <button
            onClick={() => analyze(targetId)}
            disabled={loading}
            style={{ padding: '0 30px', backgroundColor: theme.accent, border: 'none', color: '#fff', cursor: 'pointer', fontFamily: theme.font, fontWeight: 'bold' }}
          >
            {loading ? 'ANALYZING...' : 'FETCH INTEL'}
          </button>
        </div>
        {error && <div style={{ color: '#f87171', fontSize: 12, marginTop: 8 }}>{error}</div>}
      </div>

      {targetStats && myStats && (
        <div style={{ animation: 'fadeIn 0.5s' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
             <div style={{ textAlign: 'center', padding: '20px', backgroundColor: theme.panel, border: `1px solid ${theme.border}` }}>
               <div style={{ color: theme.muted, fontSize: '0.7rem' }}>ESTIMATED WIN PROBABILITY</div>
               <div style={{ fontSize: '3rem', fontWeight: 'bold', color: rec?.color }}>{winPct?.toFixed(1)}%</div>
               <div style={{ backgroundColor: rec?.color, color: '#000', display: 'inline-block', padding: '5px 20px', fontWeight: 'bold', marginTop: '10px' }}>{rec?.label}</div>
             </div>
             <div style={{ padding: '20px', backgroundColor: theme.panel, border: `1px solid ${theme.border}` }}>
               <div style={{ color: theme.muted, fontSize: '0.7rem', marginBottom: '15px' }}>THREAT ASSESSMENT: {targetName}</div>
               <StatRow label="STR" me={myStats.strength} them={targetStats.strength} />
               <StatRow label="DEF" me={myStats.defence} them={targetStats.defence} />
               <StatRow label="AGI" me={myStats.agility} them={targetStats.agility} />
               <StatRow label="ACC" me={myStats.accuracy} them={targetStats.accuracy} />
             </div>
          </div>
          <p style={{ color: theme.muted, fontSize: '0.7rem', textAlign: 'center' }}>Win probability is an estimate based on raw battle power. Equipment and hidden bonuses are not factored.</p>
        </div>
      )}

      {history.length > 0 && (
        <div style={{ marginTop: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', color: theme.muted }}>
            <History size={18} />
            <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>RECENT ANALYSES</span>
          </div>
          <div style={{ display: 'grid', gap: '10px' }}>
            {history.map(h => (
              <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${theme.border}` }}>
                <span>{h.name} <span style={{ color: theme.muted }}>[ID: {h.id}]</span></span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                  <span style={{ color: getRecommendation(h.winPct).color, fontWeight: 'bold' }}>{h.winPct.toFixed(1)}%</span>
                  <button
                    onClick={() => { setTargetId(h.id.toString()); analyze(h.id.toString()); }}
                    style={{ backgroundColor: 'transparent', border: `1px solid ${theme.muted}`, color: theme.muted, padding: '2px 10px', fontSize: '0.7rem', cursor: 'pointer' }}
                  >
                    RE-SCAN
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

const StatRow = ({ label, me, them }: { label: string, me: number, them: number }) => {
  const isBetter = me > them;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 1fr', gap: '10px', marginBottom: '8px', fontSize: '0.8rem' }}>
      <span style={{ fontWeight: 'bold', color: theme.gold }}>{label}</span>
      <span style={{ color: isBetter ? theme.highlight : theme.text }}>ME: {me.toLocaleString()}</span>
      <span style={{ color: !isBetter ? theme.red : theme.text }}>THEM: {them.toLocaleString()}</span>
    </div>
  );
};

export default AttackIntel;
