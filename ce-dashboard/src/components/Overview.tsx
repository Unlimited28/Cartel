import React from 'react';
import { theme } from '../theme';
import type { UserBasic, UserStatus } from '../types/api';
import { RefreshCcw, AlertTriangle, TrendingUp } from 'lucide-react';

interface OverviewProps {
  userData: {
    basic?: UserBasic;
    status?: UserStatus;
  };
  onRefresh: () => void;
}

const Overview: React.FC<OverviewProps> = ({ userData, onRefresh }) => {
  const { basic, status } = userData;

  if (!basic || !status) return null;

  const getBarColor = (current: number, max: number) => {
    const pct = (current / max) * 100;
    if (pct >= 70) return theme.highlight;
    if (pct >= 40) return theme.gold;
    return theme.red;
  };

  const nextMilestone = basic.reputation < 40000 ? 40000 : 160000;
  const repToNext = nextMilestone - basic.reputation;

  return (
    <div style={{ maxWidth: '800px', margin: '60px auto 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: theme.gold }}>AGENT OVERVIEW: {basic.name} [ID: {basic.userId}]</h2>
        <button
          onClick={onRefresh}
          style={{ backgroundColor: 'transparent', border: `1px solid ${theme.accent}`, color: theme.accent, padding: '5px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontFamily: theme.font, fontSize: '0.7rem' }}
        >
          <RefreshCcw size={14} /> REFRESH
        </button>
      </div>

      {/* Alert Banners */}
      {(status.inHospital || status.inJail) && (
        <div style={{ backgroundColor: theme.red, color: '#fff', padding: '15px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '15px', borderRadius: '4px', fontWeight: 'bold', animation: 'pulse 2s infinite' }}>
          <AlertTriangle size={24} />
          <span>STATUS ALERT: {status.inHospital ? 'YOU ARE CURRENTLY IN HOSPITAL' : 'YOU ARE CURRENTLY IN JAIL'}</span>
        </div>
      )}

      {/* Main Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        <StatCard label="ENERGY" value={`${status.energy} / ${status.maxEnergy}`} current={status.energy} max={status.maxEnergy} color={getBarColor(status.energy, status.maxEnergy)} />
        <StatCard label="HEALTH" value={`${status.health} / ${status.maxHealth}`} current={status.health} max={status.maxHealth} color={getBarColor(status.health, status.maxHealth)} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '20px', marginTop: '20px' }}>
        <InfoCard label="LEVEL" value={basic.level} />
        <InfoCard label="REPUTATION" value={basic.reputation.toLocaleString()} />
        <InfoCard label="CASH" value={`$${status.money.toLocaleString()}`} color={theme.highlight} />
        <InfoCard label="POINTS" value={status.points.toLocaleString()} color={theme.gold} />
      </div>

      {/* Rep Milestone */}
      <div style={{ marginTop: '30px', backgroundColor: theme.panel, padding: '20px', border: `1px solid ${theme.border}`, borderRadius: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
          <TrendingUp size={20} style={{ color: theme.gold }} />
          <h3 style={{ margin: 0, fontSize: '1rem' }}>REPUTATION MILESTONE</h3>
        </div>
        <p style={{ margin: 0, color: theme.muted, fontSize: '0.9rem' }}>
          {repToNext > 0
            ? `Distance to ${nextMilestone.toLocaleString()} rep: ${repToNext.toLocaleString()} more needed.`
            : `You have achieved the ${nextMilestone.toLocaleString()} rep milestone!`}
        </p>
        <div style={{ height: '8px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginTop: '15px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${Math.min(100, (basic.reputation / nextMilestone) * 100)}%`, backgroundColor: theme.gold }}></div>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.7; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

const StatCard = ({ label, value, current, max, color }: { label: string, value: string, current: number, max: number, color: string }) => (
  <div style={{ backgroundColor: theme.panel, padding: '20px', border: `1px solid ${theme.border}`, borderRadius: '4px' }}>
    <div style={{ color: theme.muted, fontSize: '0.7rem', marginBottom: '5px', fontWeight: 'bold' }}>{label}</div>
    <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: theme.text }}>{value}</div>
    <div style={{ height: '6px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '3px', marginTop: '12px', overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${(current / max) * 100}%`, backgroundColor: color }}></div>
    </div>
  </div>
);

const InfoCard = ({ label, value, color }: { label: string, value: string | number, color?: string }) => (
  <div style={{ backgroundColor: theme.panel, padding: '15px', border: `1px solid ${theme.border}`, borderRadius: '4px', textAlign: 'center' }}>
    <div style={{ color: theme.muted, fontSize: '0.6rem', marginBottom: '5px', fontWeight: 'bold' }}>{label}</div>
    <div style={{ fontSize: '1rem', fontWeight: 'bold', color: color || theme.text }}>{value}</div>
  </div>
);

export default Overview;
