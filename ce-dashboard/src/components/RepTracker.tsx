import React from 'react';
import { theme } from '../theme';
import type { UserBasic } from '../types/api';

interface RepTrackerProps {
  basic?: UserBasic;
}

const RepTracker: React.FC<RepTrackerProps> = ({ basic }) => {
  if (!basic) return null;

  const milestones = [
    { value: 40000, label: 'JUNIOR AGENT' },
    { value: 160000, label: 'SENIOR OPERATIVE' }
  ];

  return (
    <div style={{ maxWidth: '800px', margin: '60px auto 0' }}>
      <h2 style={{ color: theme.gold, marginBottom: '20px' }}>REPUTATION PROGRESSION</h2>

      {milestones.map(m => {
        const pct = Math.min(100, (basic.reputation / m.value) * 100);
        const remaining = Math.max(0, m.value - basic.reputation);

        return (
          <div key={m.value} style={{ backgroundColor: theme.panel, padding: '25px', border: `1px solid ${theme.border}`, marginBottom: '20px', borderRadius: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontWeight: 'bold' }}>{m.label} ({m.value.toLocaleString()} REP)</span>
              <span style={{ color: pct >= 100 ? theme.highlight : theme.gold }}>{pct.toFixed(1)}%</span>
            </div>
            <div style={{ height: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, backgroundColor: pct >= 100 ? theme.highlight : theme.gold }}></div>
            </div>
            {remaining > 0 && (
              <div style={{ marginTop: '10px', fontSize: '0.8rem', color: theme.muted }}>
                {remaining.toLocaleString()} REP remaining until unlock.
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default RepTracker;
