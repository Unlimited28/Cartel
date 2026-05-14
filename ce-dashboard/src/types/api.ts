export interface UserBasic {
  userId: number;
  name: string;
  status: string;
  level: number;
  reputation: number;
  cartelId: number;
}

export interface UserStatus {
  energy: number;
  maxEnergy: number;
  health: number;
  maxHealth: number;
  money: number;
  points: number;
  inHospital: boolean;
  inJail: boolean;
}

export interface BattleStats {
  strength: number;
  defence: number;
  agility: number;
  accuracy: number;
}

export interface UserCooldowns {
  drugCooldown: number;       // Unix timestamp
  medicalCooldown: number;
  jobCooldown: number;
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
  attackerId: number;
  defenderId: number;
  timestamp: string;
  result: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}
