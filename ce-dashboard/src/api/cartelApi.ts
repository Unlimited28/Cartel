import type { UserBasic, UserStatus, BattleStats, UserCooldowns, InventoryItem, ChatMessage, AttackLog } from '../types/api';

const BASE_URL = '/api/proxy?endpoint=';
const DESC = 'CEDashboard';

async function cartelFetch<T>(endpoint: string, key: string, params: Record<string, string> = {}): Promise<T | null> {
  const queryParams = new URLSearchParams({
    key,
    desc: DESC,
    ...params,
  });

  try {
    const response = await fetch(`${BASE_URL}${endpoint}&${queryParams.toString()}`);

    if (response.status === 429) {
      console.error('Rate limited');
      return null;
    }

    if (!response.ok) {
      console.error(`API Error: ${response.statusText}`);
      const errorData = await response.json().catch(() => ({}));
      console.error('Error data:', errorData);
      return null;
    }

    const data = await response.json();
    return data as T;
  } catch (error) {
    console.error('Fetch error:', error);
    return null;
  }
}

export type FullUserData = UserBasic & UserStatus & BattleStats & UserCooldowns;

export const fetchUser = async (key: string, types: string[] = ['basic', 'status', 'battlestats', 'cooldowns'], targetId?: number) => {
  const params: Record<string, string> = {
    type: types.join(','),
  };
  if (targetId) {
    params.id = targetId.toString();
  }
  return cartelFetch<FullUserData>('/user', key, params);
};

export const fetchInventory = async (key: string) => {
  const data = await cartelFetch<{ inventory: InventoryItem[] }>('/inventory', key, { type: 'basic' });
  return data ? data.inventory : null;
};

export const fetchChat = async (key: string, limit = 50) => {
  const data = await cartelFetch<{ globalChat: ChatMessage[] }>('/chat', key, { type: 'global', limit: limit.toString() });
  return data ? data.globalChat : null;
};

export const fetchAttacks = async (key: string) => {
  const data = await cartelFetch<{ attacks: AttackLog[] }>('/user', key, { type: 'attacks' });
  return data ? data.attacks : null;
};
