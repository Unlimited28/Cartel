import { useState, useEffect } from 'react';

// ⚠️ OWNER ONLY — change this salt to invalidate all existing codes
const SECRET_SALT = "gstackbank";

export function usePremium(playerUserId: number | null) {
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    if (playerUserId) {
      const stored = localStorage.getItem(`ce_premium_${playerUserId}`);
      setIsPremium(stored === "true");
    } else {
      setIsPremium(false);
    }
  }, [playerUserId]);

  const unlock = (code: string): { success: boolean; error?: string } => {
    if (!playerUserId) return { success: false, error: "Connect your API key first." };

    const parts = code.trim().toUpperCase().split("-");

    if (parts.length !== 3) {
      return { success: false, error: "Invalid code format." };
    }

    const [prefix, codePlayerId, codeSalt] = parts;

    if (prefix !== "BRAVOO") {
      return { success: false, error: "Invalid code." };
    }

    if (parseInt(codePlayerId) !== playerUserId) {
      return { success: false, error: "This code belongs to a different player." };
    }

    if (codeSalt !== SECRET_SALT.toUpperCase()) {
      return { success: false, error: "Invalid code." };
    }

    localStorage.setItem(`ce_premium_${playerUserId}`, "true");
    setIsPremium(true);
    return { success: true };
  };

  const revoke = () => {
    if (!playerUserId) return;
    localStorage.removeItem(`ce_premium_${playerUserId}`);
    setIsPremium(false);
  };

  return { isPremium, unlock, revoke };
}
