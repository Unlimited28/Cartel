import React from 'react';
import { theme } from '../theme';
import { Lock } from 'lucide-react';

interface LockedTabProps {
  children: React.ReactNode;
}

const LockedTab: React.FC<LockedTabProps> = ({ children }) => {
  return (
    <div style={{ position: 'relative', minHeight: '400px' }}>
      {/* Blurred Teaser Content */}
      <div style={{ filter: 'blur(8px)', opacity: 0.3, pointerEvents: 'none', userSelect: 'none' }}>
        {children}
      </div>

      {/* Lock Overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(10, 12, 10, 0.4)',
        zIndex: 5
      }}>
        <div style={{
          backgroundColor: theme.panel,
          border: `1px solid ${theme.border}`,
          padding: '40px',
          borderRadius: '8px',
          textAlign: 'center',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
        }}>
          <Lock size={48} style={{ color: theme.gold, marginBottom: '20px' }} />
          <h3 style={{ color: theme.gold, margin: '0 0 10px 0' }}>CLASSIFIED DATA</h3>
          <p style={{ color: theme.text, margin: 0, fontSize: '0.9rem' }}>
            This intelligence panel requires Premium Access.
          </p>
          <p style={{ color: theme.muted, fontSize: '0.8rem', marginTop: '10px' }}>
            Contact BRAVOO in-game to unlock.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LockedTab;
