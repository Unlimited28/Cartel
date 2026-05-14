import React from 'react';
import { theme } from '../theme';
import type { BattleStats } from '../types/api';

interface BattleStatsProps {
  stats?: BattleStats;
}

const BattleStatsTab: React.FC<BattleStatsProps> = ({ stats }) => {
  if (!stats) return null;

  const total = stats.strength + stats.defence + stats.agility + stats.accuracy;
  const isImbalanced = (val: number) => total > 0 && (val / total) < 0.15;

  const statsList = [
    { label: 'STRENGTH', value: stats.strength, color: '#ff4444' },
    { label: 'DEFENCE', value: stats.defence, color: '#4444ff' },
    { label: 'AGILITY', value: stats.agility, color: '#44ff44' },
    { label: 'ACCURACY', value: stats.accuracy, color: theme.gold },
    { label: 'INTELLIGENCE', value: (stats as any).intelligence || 0, color: '#aa44ff' },
  ];

  const totalPower = stats.strength + stats.defence + stats.agility + stats.accuracy;

  return (
    <div style={{ maxWidth: '800px', margin: '60px auto 0' }}>
      <h2 style={{ color: theme.gold, marginBottom: '20px' }}>BATTLE CAPABILITIES</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        {statsList.map(s => (
          <div key={s.label} style={{ backgroundColor: theme.panel, padding: '20px', border: `1px solid ${theme.border}`, borderRadius: '4px' }}>
            <div style={{ color: theme.muted, fontSize: '0.7rem', marginBottom: '5px' }}>{s.label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: theme.text }}>{s.value.toLocaleString()}</div>
            <div style={{ height: '4px', backgroundColor: 'rgba(255,255,255,0.05)', marginTop: '10px' }}>
              <div style={{ height: '100%', width: `${(s.value / total) * 100}%`, backgroundColor: s.color }}></div>
            </div>
            {isImbalanced(s.value) && (
              <div style={{ color: theme.red, fontSize: '0.6rem', marginTop: '5px' }}>⚠️ CRITICALLY LOW</div>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: '30px', backgroundColor: theme.panel, padding: '20px', border: `1px solid ${theme.border}` }}>
        <div style={{ color: theme.muted, fontSize: '0.8rem' }}>TOTAL BATTLE POWER</div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: theme.gold }}>{totalPower.toLocaleString()}</div>
      </div>
    </div>
  );
};

export default BattleStatsTab;
