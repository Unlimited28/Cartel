import React, { useState, useEffect, useMemo } from 'react';
import { theme } from '../theme';
import type { InventoryItem } from '../types/api';
import { fetchInventory } from '../api/cartelApi';

interface InventoryProps {
  apiKey: string;
}

const Inventory: React.FC<InventoryProps> = ({ apiKey }) => {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [sortKey, setSortKey] = useState<'value' | 'name' | 'quantity'>('value');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await fetchInventory(apiKey);
      if (data) setItems(data);
      setLoading(false);
    };
    load();
  }, [apiKey]);

  const groupedItems = useMemo(() => {
    const groups: Record<string, InventoryItem[]> = {};
    items.forEach(item => {
      if (!groups[item.type]) groups[item.type] = [];
      groups[item.type].push(item);
    });

    // Sort within groups
    Object.keys(groups).forEach(type => {
      groups[type].sort((a, b) => {
        if (sortKey === 'value') {
          const valA = parseInt(a.value.replace(/[^0-9]/g, '')) || 0;
          const valB = parseInt(b.value.replace(/[^0-9]/g, '')) || 0;
          return valB - valA;
        }
        if (sortKey === 'quantity') return b.quantity - a.quantity;
        return a.name.localeCompare(b.name);
      });
    });

    return groups;
  }, [items, sortKey]);

  const totalValue = items.reduce((acc, item) => {
    const val = parseInt(item.value.replace(/[^0-9]/g, '')) || 0;
    return acc + (val * item.quantity);
  }, 0);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '100px', color: theme.gold }}>SCANNING INVENTORY...</div>;

  return (
    <div style={{ maxWidth: '1000px', margin: '60px auto 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: theme.gold, margin: 0 }}>EQUIPMENT & MANIFEST</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
           <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as any)}
            style={{ backgroundColor: theme.panel, color: theme.text, border: `1px solid ${theme.border}`, padding: '5px', fontFamily: theme.font }}
           >
             <option value="value">SORT BY VALUE</option>
             <option value="name">SORT BY NAME</option>
             <option value="quantity">SORT BY QTY</option>
           </select>
        </div>
      </div>

      {Object.keys(groupedItems).sort().map(type => (
        <div key={type} style={{ marginBottom: '30px' }}>
          <h3 style={{ borderBottom: `1px solid ${theme.accent}`, color: theme.accent, paddingBottom: '5px', fontSize: '0.9rem' }}>{type.toUpperCase()}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '10px', marginTop: '10px' }}>
            {groupedItems[type].map(item => (
              <div key={item.itemId} style={{ backgroundColor: theme.panel, border: `1px solid ${theme.border}`, padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {item.name}
                    {item.equipped && <span style={{ fontSize: '0.6rem', backgroundColor: theme.accent, padding: '2px 4px', borderRadius: '2px' }}>EQUIPPED</span>}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: theme.muted }}>Quantity: {item.quantity}</div>
                </div>
                <div style={{ color: theme.gold, fontWeight: 'bold' }}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <div style={{ backgroundColor: theme.panel, padding: '20px', border: `1px solid ${theme.gold}`, marginTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 'bold', letterSpacing: '1px' }}>ESTIMATED NET WORTH (INVENTORY)</span>
        <span style={{ color: theme.gold, fontSize: '1.5rem', fontWeight: 'bold' }}>${totalValue.toLocaleString()}</span>
      </div>
    </div>
  );
};

export default Inventory;
