import React, { useState, useMemo } from 'react';
import { theme } from '../theme';
import type { BattleStats } from '../types/api';
import { fetchChat, fetchAttacks, fetchUser } from '../api/cartelApi';
import { Users, ShieldAlert, Zap, Plus } from 'lucide-react';

interface PlayerRecord {
  userId: number;
  name: string;
  lastSeen: number;
  battleStats?: BattleStats;
  winProbability?: number;
  statsLastFetched?: number;
}

interface PlayerSearchProps {
  apiKey: string;
  myStats?: BattleStats;
}

const PlayerSearch: React.FC<PlayerSearchProps> = ({ apiKey, myStats }) => {
  const [db, setDb] = useState<PlayerRecord[]>(() => {
    const saved = localStorage.getItem('ce_player_db');
    return saved ? JSON.parse(saved) : [];
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [minWin, setMinWin] = useState(0);
  const [minPower, setMinPower] = useState(0);
  const [maxPower, setMaxPower] = useState(1000000000);
  const [sortBy, setSortBy] = useState<'win' | 'power' | 'name'>('win');
  const [manualId, setManualId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState<{current: number, total: number} | null>(null);
  const [error, setError] = useState('');

  const showError = (msg: string) => {
    setError(msg);
    setTimeout(() => setError(''), 4000);
  };

  const saveDb = (newDb: PlayerRecord[]) => {
    const limited = newDb.sort((a, b) => b.lastSeen - a.lastSeen).slice(0, 500);
    setDb(limited);
    localStorage.setItem('ce_player_db', JSON.stringify(limited));
  };

  const calculateWinPct = (me: BattleStats, them: BattleStats) => {
    const myPower = me.strength + me.defence + me.agility + me.accuracy;
    const theirPower = them.strength + them.defence + them.agility + them.accuracy;
    if (myPower === 0 && theirPower === 0) return 50;
    return (myPower / (myPower + theirPower)) * 100;
  };

  const getPower = (stats?: BattleStats) => {
    if (!stats) return 0;
    return stats.strength + stats.defence + stats.agility + stats.accuracy;
  };

  const scanChat = async () => {
    setIsScanning(true);
    const messages = await fetchChat(apiKey);
    if (messages) {
      const newPlayers: PlayerRecord[] = [...db];
      messages.forEach(m => {
        const existing = newPlayers.find(p => p.userId === m.userId);
        if (existing) {
          existing.lastSeen = Date.now();
        } else {
          newPlayers.push({ userId: m.userId, name: m.name, lastSeen: Date.now() });
        }
      });
      saveDb(newPlayers);
    }
    setIsScanning(false);
  };

  const scanAttacks = async () => {
    setIsScanning(true);
    const attacks = await fetchAttacks(apiKey);
    if (attacks) {
      const newPlayers: PlayerRecord[] = [...db];
      attacks.forEach(a => {
        [a.attackerId, a.defenderId].forEach(id => {
          if (id === 0) return;
          const existing = newPlayers.find(p => p.userId === id);
          if (!existing) {
            newPlayers.push({ userId: id, name: `Unknown (${id})`, lastSeen: Date.now() });
          } else {
            existing.lastSeen = Date.now();
          }
        });
      });
      saveDb(newPlayers);
    }
    setIsScanning(false);
  };

  const addManual = async () => {
    if (!manualId) return;
    const id = parseInt(manualId);
    if (isNaN(id)) return;

    setIsScanning(true);
    const data = await fetchUser(apiKey, ['basic', 'battle_stats'], id);
    if (data?.basic) {
      const newDb = [...db];
      const existing = newDb.find(p => p.userId === id);
      const record: PlayerRecord = {
        userId: id,
        name: data.basic.name,
        lastSeen: Date.now(),
        battleStats: data.battle_stats,
        winProbability: myStats && data.battle_stats ? calculateWinPct(myStats, data.battle_stats) : undefined,
        statsLastFetched: data.battle_stats ? Date.now() : undefined
      };

      if (existing) {
        Object.assign(existing, record);
      } else {
        newDb.push(record);
      }
      saveDb(newDb);
      setManualId('');
    } else {
      showError('Player not found.');
    }
    setIsScanning(false);
  };

  const fetchPlayerStats = async (userId: number) => {
    const data = await fetchUser(apiKey, ['basic', 'battle_stats'], userId);
    if (data?.battle_stats && data?.basic) {
      const newDb = db.map(p => {
        if (p.userId === userId) {
          return {
            ...p,
            name: data.basic!.name,
            battleStats: data.battle_stats,
            winProbability: myStats ? calculateWinPct(myStats, data.battle_stats!) : undefined,
            statsLastFetched: Date.now()
          };
        }
        return p;
      });
      saveDb(newDb);
    }
  };

  const fetchAllStats = async () => {
    const playersToFetch = filteredPlayers.filter(p => !p.battleStats);
    if (playersToFetch.length === 0) return;

    setIsScanning(true);
    let currentDb = [...db];

    for (let i = 0; i < playersToFetch.length; i++) {
      setScanProgress({ current: i + 1, total: playersToFetch.length });
      const p = playersToFetch[i];
      const data = await fetchUser(apiKey, ['basic', 'battle_stats'], p.userId);

      if (data?.battle_stats && data?.basic) {
        currentDb = currentDb.map(item => {
          if (item.userId === p.userId) {
            return {
              ...item,
              name: data.basic!.name,
              battleStats: data.battle_stats,
              winProbability: myStats ? calculateWinPct(myStats, data.battle_stats!) : undefined,
              statsLastFetched: Date.now()
            };
          }
          return item;
        });
      }

      await new Promise(resolve => setTimeout(resolve, 400));
    }

    saveDb(currentDb);
    setScanProgress(null);
    setIsScanning(false);
  };

  const filteredPlayers = useMemo(() => {
    return db.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.userId.toString().includes(searchTerm);
      const matchesWin = p.winProbability === undefined || p.winProbability >= minWin;
      const power = getPower(p.battleStats);
      const matchesPower = (power === 0 && !p.battleStats) || (power >= minPower && power <= maxPower);
      return matchesSearch && matchesWin && matchesPower;
    }).sort((a, b) => {
      if (sortBy === 'win') return (b.winProbability || 0) - (a.winProbability || 0);
      if (sortBy === 'power') return getPower(a.battleStats) - getPower(b.battleStats);
      return a.name.localeCompare(b.name);
    });
  }, [db, searchTerm, minWin, minPower, maxPower, sortBy]);

  return (
    <div style={{ maxWidth: '1000px', margin: '60px auto 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: theme.gold, margin: 0 }}>PLAYER DATABASE</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ display: 'flex', border: `1px solid ${theme.border}` }}>
             <input
              type="text"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              placeholder="MANUAL ID"
              style={{ width: '100px', padding: '5px 10px', backgroundColor: '#000', border: 'none', color: theme.gold, fontSize: '0.7rem', fontFamily: theme.font }}
             />
             <button onClick={addManual} disabled={isScanning} style={{ ...scanButtonStyle, border: 'none', borderLeft: `1px solid ${theme.border}` }}><Plus size={14} /> ADD</button>
          </div>
          {error && <div style={{ color: '#f87171', fontSize: 10, alignSelf: 'center' }}>{error}</div>}
          <button onClick={scanChat} disabled={isScanning} style={scanButtonStyle}><Users size={14} /> SCAN CHAT</button>
          <button onClick={scanAttacks} disabled={isScanning} style={scanButtonStyle}><ShieldAlert size={14} /> SCAN ATTACKS</button>
        </div>
      </div>

      <div style={{ backgroundColor: theme.panel, padding: '20px', border: `1px solid ${theme.border}`, marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ flex: 2 }}>
            <div style={{ color: theme.muted, fontSize: '0.6rem', marginBottom: '5px' }}>SEARCH BY NAME OR ID</div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Agent name..."
              style={{ width: '100%', padding: '10px', boxSizing: 'border-box', backgroundColor: '#000', border: `1px solid ${theme.border}`, color: theme.gold, fontFamily: theme.font }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: theme.muted, fontSize: '0.6rem', marginBottom: '5px' }}>SORT BY</div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{ width: '100%', padding: '10px', backgroundColor: '#000', border: `1px solid ${theme.border}`, color: theme.gold, fontFamily: theme.font }}
            >
              <option value="win">WIN PROBABILITY (DESC)</option>
              <option value="power">BATTLE POWER (ASC)</option>
              <option value="name">NAME (A-Z)</option>
            </select>
          </div>
          <button onClick={fetchAllStats} disabled={isScanning} style={{ ...scanButtonStyle, backgroundColor: theme.gold, color: '#000', padding: '12px 20px', height: '42px', alignSelf: 'flex-end' }}>
            <Zap size={14} /> FETCH ALL
          </button>
        </div>

        <div style={{ display: 'flex', gap: '40px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: theme.muted, fontSize: '0.6rem', marginBottom: '5px' }}>MIN WIN PROBABILITY: {minWin}%</div>
            <input type="range" min="0" max="100" value={minWin} onChange={(e) => setMinWin(parseInt(e.target.value))} style={{ width: '100%' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: theme.muted, fontSize: '0.6rem', marginBottom: '5px' }}>POWER RANGE: {minPower.toLocaleString()} - {maxPower.toLocaleString()}</div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="number"
                value={minPower}
                onChange={(e) => setMinPower(parseInt(e.target.value) || 0)}
                style={{ width: '50%', padding: '5px', backgroundColor: '#000', border: `1px solid ${theme.border}`, color: theme.text, fontSize: '0.7rem' }}
              />
              <input
                type="number"
                value={maxPower}
                onChange={(e) => setMaxPower(parseInt(e.target.value) || 0)}
                style={{ width: '50%', padding: '5px', backgroundColor: '#000', border: `1px solid ${theme.border}`, color: theme.text, fontSize: '0.7rem' }}
              />
            </div>
          </div>
        </div>
      </div>

      {scanProgress && (
        <div style={{ marginBottom: '20px', color: theme.gold, fontSize: '0.8rem', textAlign: 'center' }}>
          FETCHING DATA: {scanProgress.current} / {scanProgress.total} OPERATIVES...
          <div style={{ height: '4px', backgroundColor: 'rgba(255,255,255,0.05)', marginTop: '10px' }}>
            <div style={{ height: '100%', width: `${(scanProgress.current / scanProgress.total) * 100}%`, backgroundColor: theme.gold }}></div>
          </div>
        </div>
      )}

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: `1px solid ${theme.border}`, color: theme.muted }}>
            <th style={{ padding: '10px' }}>PLAYER</th>
            <th style={{ padding: '10px' }}>BATTLE POWER</th>
            <th style={{ padding: '10px' }}>WIN %</th>
            <th style={{ padding: '10px', textAlign: 'right' }}>ACTION</th>
          </tr>
        </thead>
        <tbody>
          {filteredPlayers.map(p => {
            const power = getPower(p.battleStats);
            return (
              <tr key={p.userId} style={{ borderBottom: `1px solid ${theme.border}`, backgroundColor: 'rgba(255,255,255,0.01)' }}>
                <td style={{ padding: '15px 10px' }}>
                  <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                  <div style={{ fontSize: '0.7rem', color: theme.muted }}>ID: {p.userId}</div>
                </td>
                <td style={{ padding: '10px' }}>
                  {p.battleStats ? power.toLocaleString() : '---'}
                </td>
                <td style={{ padding: '10px' }}>
                  {p.winProbability !== undefined ? (
                    <span style={{ color: p.winProbability >= 65 ? theme.highlight : p.winProbability >= 45 ? theme.gold : theme.red, fontWeight: 'bold' }}>
                      {p.winProbability.toFixed(1)}%
                    </span>
                  ) : '---'}
                </td>
                <td style={{ padding: '10px', textAlign: 'right' }}>
                  <button
                    onClick={() => fetchPlayerStats(p.userId)}
                    disabled={isScanning}
                    style={{ backgroundColor: 'transparent', border: `1px solid ${theme.accent}`, color: theme.accent, padding: '5px 10px', fontSize: '0.7rem', cursor: 'pointer' }}
                  >
                    FETCH STATS
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const scanButtonStyle = {
  backgroundColor: 'transparent',
  border: `1px solid ${theme.accent}`,
  color: theme.accent,
  padding: '8px 15px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontFamily: theme.font,
  fontSize: '0.7rem',
  fontWeight: 'bold'
};

export default PlayerSearch;
