import type { UserBasic, UserStatus, BattleStats, UserCooldowns, InventoryItem, ChatMessage, AttackLog } from '../types/api';

const BASE_URL = 'https://cartelempire.online/api';
const DESC = 'CEDashboard';

async function cartelFetch<T>(endpoint: string, key: string, params: Record<string, string> = {}): Promise<T | null> {
  const queryParams = new URLSearchParams({
    key,
    desc: DESC,
    ...params,
  });

  try {
    const response = await fetch(`${BASE_URL}${endpoint}?${queryParams.toString()}`);

    if (response.status === 429) {
      console.error('Rate limited');
      return null;
    }

    if (!response.ok) {
      console.error(`API Error: ${response.statusText}`);
      return null;
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    console.error('Fetch error:', error);
    return null;
  }
}

export const fetchUser = async (key: string, types: string[] = ['basic', 'status', 'battle_stats', 'cooldowns'], targetId?: number) => {
  const params: Record<string, string> = {
    type: types.join(','),
  };
  if (targetId) {
    params.id = targetId.toString();
  }
  return cartelFetch<{
    basic?: UserBasic;
    status?: UserStatus;
    battle_stats?: BattleStats;
    cooldowns?: UserCooldowns;
  }>('/user', key, params);
};

export const fetchInventory = async (key: string) => {
  return cartelFetch<InventoryItem[]>('/inventory', key, { type: 'basic' });
};

export const fetchChat = async (key: string, limit = 50) => {
  return cartelFetch<ChatMessage[]>('/chat', key, { type: 'global', limit: limit.toString() });
};

export const fetchAttacks = async (key: string) => {
  return cartelFetch<AttackLog[]>('/user', key, { type: 'attacks' });
};
