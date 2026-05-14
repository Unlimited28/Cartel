import React, { useState, useEffect, useCallback } from 'react';
import { theme } from './theme';
import { fetchUser } from './api/cartelApi';
import type { UserBasic, UserStatus, BattleStats, UserCooldowns } from './types/api';
import Overview from './components/Overview';
import LockedTab from './components/LockedTab';
import BattleStatsTab from './components/BattleStats';
import CooldownTracker from './components/CooldownTracker';
import Inventory from './components/Inventory';
import AttackIntel from './components/AttackIntel';
import PlayerSearch from './components/PlayerSearch';
import RepTracker from './components/RepTracker';
import { usePremium } from './hooks/usePremium';
import {
  LayoutDashboard,
  Swords,
  ShieldAlert,
  Clock,
  Package,
  Search,
  BarChart3,
  Key
} from 'lucide-react';

type Tab = 'overview' | 'battle' | 'rep' | 'cooldowns' | 'inventory' | 'intel' | 'search';

interface UserData {
  basic?: UserBasic;
  status?: UserStatus;
  battle_stats?: BattleStats;
  cooldowns?: UserCooldowns;
}

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>(localStorage.getItem('ce_api_key') || '');
  const [tempKey, setTempKey] = useState<string>(apiKey);
  const [isConnecting, setIsConnecting] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [premiumCode, setPremiumCode] = useState('');
  const [error, setError] = useState('');

  const { isPremium, unlock } = usePremium(userData?.basic?.userId ?? null);

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(''), 4000);
  };

  const connect = useCallback(async (key: string) => {
    if (!key) return;
    setIsConnecting(true);
    const data = await fetchUser(key);
    if (data) {
      setUserData(data);
      setApiKey(key);
      localStorage.setItem('ce_api_key', key);
    } else {
      showError('Failed to connect. Please check your API key.');
    }
    setIsConnecting(false);
  }, []);

  useEffect(() => {
    const savedKey = localStorage.getItem('ce_api_key');
    if (savedKey) {
      connect(savedKey);
    }
  }, [connect]);

  const handleTabClick = (tab: Tab) => {
    if (tab !== 'overview' && !isPremium) {
      setActiveTab(tab);
      setIsUnlockModalOpen(true);
    } else {
      setActiveTab(tab);
    }
  };

  const handleUnlock = () => {
    const result = unlock(premiumCode);
    if (result.success) {
      setIsUnlockModalOpen(false);
      setPremiumCode('');
    } else {
      showError(result.error);
    }
  };

  const renderTabContent = () => {
    if (!userData) return <div style={{ color: theme.text, textAlign: 'center', marginTop: '50px' }}>Please connect with your API key.</div>;

    switch (activeTab) {
      case 'overview':
        return <Overview userData={userData} onRefresh={() => connect(apiKey)} />;
      case 'battle':
        return isPremium ? <BattleStatsTab stats={userData.battle_stats} /> : <LockedTab><BattleStatsTab stats={userData.battle_stats} /></LockedTab>;
      case 'rep':
        return isPremium ? <RepTracker basic={userData.basic} /> : <LockedTab><RepTracker basic={userData.basic} /></LockedTab>;
      case 'cooldowns':
        return isPremium ? <CooldownTracker cooldowns={userData.cooldowns} apiKey={apiKey} /> : <LockedTab><CooldownTracker cooldowns={userData.cooldowns} apiKey={apiKey} /></LockedTab>;
      case 'inventory':
        return isPremium ? <Inventory apiKey={apiKey} /> : <LockedTab><Inventory apiKey={apiKey} /></LockedTab>;
      case 'intel':
        return isPremium ? <AttackIntel myStats={userData.battle_stats} apiKey={apiKey} /> : <LockedTab><AttackIntel myStats={userData.battle_stats} apiKey={apiKey} /></LockedTab>;
      case 'search':
        return isPremium ? <PlayerSearch apiKey={apiKey} myStats={userData.battle_stats} /> : <LockedTab><PlayerSearch apiKey={apiKey} myStats={userData.battle_stats} /></LockedTab>;
      default:
        return <Overview userData={userData} onRefresh={() => connect(apiKey)} />;
    }
  };

  return (
    <div style={{ backgroundColor: theme.bg, color: theme.text, minHeight: '100vh', fontFamily: theme.font }}>
      {/* Header */}
      <header style={{ padding: '20px', borderBottom: `1px solid ${theme.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, color: theme.gold, fontSize: '1.5rem', letterSpacing: '2px' }}>CE OPS CENTER</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: userData ? theme.highlight : theme.red, boxShadow: userData ? `0 0 10px ${theme.highlight}` : 'none' }}></div>
          <span style={{ fontSize: '0.8rem', color: theme.muted }}>{userData ? 'CONNECTED' : 'DISCONNECTED'}</span>
        </div>
      </header>

      {/* API Key Input Section */}
      {!userData && (
        <div style={{ padding: '40px 20px', maxWidth: '500px', margin: '0 auto' }}>
          <div style={{ backgroundColor: theme.panel, padding: '30px', border: `1px solid ${theme.border}`, borderRadius: '4px' }}>
            <h2 style={{ color: theme.gold, marginTop: 0 }}>MISSION BRIEFING</h2>
            <p style={{ color: theme.muted, fontSize: '0.9rem' }}>Enter your API key to access the operations dashboard.</p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <input
                type="password"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && connect(tempKey)}
                placeholder="USER_API_KEY"
                style={{ flex: 1, padding: '10px', backgroundColor: '#000', border: `1px solid ${theme.border}`, color: theme.gold, outline: 'none', fontFamily: theme.font }}
              />
              <button
                onClick={() => connect(tempKey)}
                disabled={isConnecting}
                style={{ padding: '10px 20px', backgroundColor: theme.accent, border: 'none', color: '#fff', cursor: 'pointer', fontFamily: theme.font, fontWeight: 'bold' }}
              >
                {isConnecting ? 'CONNECTING...' : 'CONNECT'}
              </button>
            </div>
            {error && <div style={{ color: '#f87171', fontSize: 12, marginTop: 8 }}>{error}</div>}
            <p style={{ fontSize: '0.7rem', color: theme.muted, marginTop: '20px' }}>
              Your API key is stored locally and never shared. Find it in your Cartel Empire settings.
            </p>
          </div>
        </div>
      )}

      {/* Main Content */}
      {userData && (
        <main style={{ padding: '20px', paddingBottom: '100px' }}>
          {renderTabContent()}
        </main>
      )}

      {/* Navigation */}
      {userData && (
        <>
          {/* Desktop Nav */}
          <nav className="desktop-nav">
             <NavButton icon={<LayoutDashboard size={18} />} label="OVERVIEW" active={activeTab === 'overview'} onClick={() => handleTabClick('overview')} />
             <NavButton icon={<Swords size={18} />} label="BATTLE" active={activeTab === 'battle'} onClick={() => handleTabClick('battle')} premium={!isPremium} />
             <NavButton icon={<BarChart3 size={18} />} label="REP" active={activeTab === 'rep'} onClick={() => handleTabClick('rep')} premium={!isPremium} />
             <NavButton icon={<Clock size={18} />} label="COOLDOWNS" active={activeTab === 'cooldowns'} onClick={() => handleTabClick('cooldowns')} premium={!isPremium} />
             <NavButton icon={<Package size={18} />} label="INVENTORY" active={activeTab === 'inventory'} onClick={() => handleTabClick('inventory')} premium={!isPremium} />
             <NavButton icon={<ShieldAlert size={18} />} label="INTEL" active={activeTab === 'intel'} onClick={() => handleTabClick('intel')} premium={!isPremium} />
             <NavButton icon={<Search size={18} />} label="SEARCH" active={activeTab === 'search'} onClick={() => handleTabClick('search')} premium={!isPremium} />
          </nav>

          {/* Mobile Nav */}
          <nav className="mobile-nav">
             <MobileNavIcon icon={<LayoutDashboard size={20} />} active={activeTab === 'overview'} onClick={() => handleTabClick('overview')} />
             <MobileNavIcon icon={<Swords size={20} />} active={activeTab === 'battle'} onClick={() => handleTabClick('battle')} premium={!isPremium} />
             <MobileNavIcon icon={<BarChart3 size={20} />} active={activeTab === 'rep'} onClick={() => handleTabClick('rep')} premium={!isPremium} />
             <MobileNavIcon icon={<Clock size={20} />} active={activeTab === 'cooldowns'} onClick={() => handleTabClick('cooldowns')} premium={!isPremium} />
             <MobileNavIcon icon={<Package size={20} />} active={activeTab === 'inventory'} onClick={() => handleTabClick('inventory')} premium={!isPremium} />
             <MobileNavIcon icon={<ShieldAlert size={20} />} active={activeTab === 'intel'} onClick={() => handleTabClick('intel')} premium={!isPremium} />
             <MobileNavIcon icon={<Search size={20} />} active={activeTab === 'search'} onClick={() => handleTabClick('search')} premium={!isPremium} />
          </nav>
        </>
      )}

      {/* Unlock Modal */}
      {isUnlockModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '20px' }}>
          <div style={{ backgroundColor: theme.panel, border: `1px solid ${theme.gold}`, padding: '30px', maxWidth: '400px', width: '100%', borderRadius: '4px' }}>
             <h3 style={{ color: theme.gold, marginTop: 0, textAlign: 'center' }}>PREMIUM ACCESS REQUIRED</h3>
             <p style={{ textAlign: 'center', color: theme.text }}>Contact <strong>BRAVOO</strong> in-game to obtain your unique access code.</p>
             <div style={{ marginTop: '20px' }}>
               <input
                type="text"
                value={premiumCode}
                onChange={(e) => setPremiumCode(e.target.value)}
                placeholder="BRAVOO-XXXX-XXXXXX"
                style={{ width: '100%', padding: '12px', boxSizing: 'border-box', backgroundColor: '#000', border: `1px solid ${theme.border}`, color: theme.gold, outline: 'none', fontFamily: theme.font, textAlign: 'center' }}
               />
               <button
                onClick={handleUnlock}
                style={{ width: '100%', padding: '12px', marginTop: '10px', backgroundColor: theme.gold, border: 'none', color: '#000', fontWeight: 'bold', cursor: 'pointer', fontFamily: theme.font }}
               >
                 UNLOCK FEATURES
               </button>
               <button
                onClick={() => setIsUnlockModalOpen(false)}
                style={{ width: '100%', padding: '12px', marginTop: '10px', backgroundColor: 'transparent', border: `1px solid ${theme.border}`, color: theme.muted, cursor: 'pointer', fontFamily: theme.font }}
               >
                 CANCEL
               </button>
             </div>
          </div>
        </div>
      )}

      <style>{`
        .desktop-nav {
          display: flex;
          position: fixed;
          top: 80px;
          left: 0;
          right: 0;
          justify-content: center;
          gap: 20px;
          padding: 10px;
          backgroundColor: rgba(10, 12, 10, 0.9);
          border-bottom: 1px solid ${theme.border};
          z-index: 10;
        }
        .mobile-nav {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          justify-content: space-around;
          padding: 10px;
          background-color: ${theme.panel};
          border-top: 1px solid ${theme.border};
          z-index: 10;
        }
        @media (max-width: 768px) {
          .desktop-nav { display: none; }
          .mobile-nav { display: flex; }
        }
      `}</style>
    </div>
  );
};

interface NavButtonProps {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
  premium?: boolean;
}

const NavButton: React.FC<NavButtonProps> = ({ icon, label, active, onClick, premium }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 16px',
      backgroundColor: active ? theme.accent : 'transparent',
      border: 'none',
      color: active ? '#fff' : premium ? theme.muted : theme.text,
      cursor: 'pointer',
      fontFamily: theme.font,
      fontSize: '0.8rem',
      fontWeight: 'bold',
      letterSpacing: '1px',
      borderRadius: '4px',
      position: 'relative'
    }}
  >
    {icon}
    {label}
    {premium && <Key size={12} style={{ color: theme.gold, marginLeft: '4px' }} />}
  </button>
);

interface MobileNavIconProps {
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
  premium?: boolean;
}

const MobileNavIcon: React.FC<MobileNavIconProps> = ({ icon, active, onClick, premium }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '10px',
      backgroundColor: 'transparent',
      border: 'none',
      color: active ? theme.gold : premium ? theme.muted : theme.text,
      cursor: 'pointer',
      position: 'relative'
    }}
  >
    {icon}
    {premium && <Key size={10} style={{ color: theme.gold, position: 'absolute', top: 5, right: 5 }} />}
  </button>
);

export default App;
