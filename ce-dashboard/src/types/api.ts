export interface UserBasic {
  userId: number;
  name: string;
  status: string;
  level: number;
  reputation: number;
  cartelId: number | null;
  cartelName?: string | null;
}

export interface UserStatus {
  status: string;
  currentLife: number;
  maxLife: number;
  currentEnergy: number;
  maxEnergy: number;
  jailRelease: number;
  hospitalRelease: number;
}

export interface BattleStats {
  strength: number;
  defence: number;
  agility: number;
  accuracy: number;
  intelligence: number;
}

export interface UserCooldowns {
  drugCooldown: string | number;
  medicalCooldown: string | number;
  boosterCooldown: string | number;
}

export interface InventoryItem {
  itemId: number;
  name: string;
  quantity: number;
  equipped: boolean;
  type: string;
  value: string;
}

export interface ChatMessage {
  id: number;
  userId: number;
  name: string;
  posted: string;
  message: string;
}

export interface AttackLog {
  id: number;
  attackerId?: number;
  defenderId?: number;
  initiatorId?: number;
  targetId?: number;
  timestamp?: string;
  created?: string;
  result: string;
  outcome?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}
