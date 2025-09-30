/**
 * Moon Phase Calculator
 * Calculates the current moon phase and determines if it's a Full Moon
 */

export enum MoonPhase {
  NEW_MOON = 'New Moon',
  WAXING_CRESCENT = 'Waxing Crescent',
  FIRST_QUARTER = 'First Quarter',
  WAXING_GIBBOUS = 'Waxing Gibbous',
  FULL_MOON = 'Full Moon',
  WANING_GIBBOUS = 'Waning Gibbous',
  LAST_QUARTER = 'Last Quarter',
  WANING_CRESCENT = 'Waning Crescent',
}

export interface MoonPhaseInfo {
  phase: MoonPhase;
  illumination: number; // 0-1 (0 = new moon, 1 = full moon)
  age: number; // days since new moon (0-29.53)
  isFullMoon: boolean;
  daysUntilFullMoon: number;
  emoji: string;
}

/**
 * Calculate moon phase based on date
 * Uses the lunar cycle algorithm
 */
export function calculateMoonPhase(date: Date = new Date()): MoonPhaseInfo {
  // Known new moon date: January 6, 2000, 18:14 UTC
  const knownNewMoon = new Date('2000-01-06T18:14:00Z');
  const lunarCycle = 29.53058867; // Average lunar cycle in days

  // Calculate days since known new moon
  const daysSinceKnownNewMoon = (date.getTime() - knownNewMoon.getTime()) / (1000 * 60 * 60 * 24);
  
  // Calculate current position in lunar cycle
  const age = daysSinceKnownNewMoon % lunarCycle;
  
  // Calculate illumination (0-1)
  const illumination = (1 - Math.cos((age / lunarCycle) * 2 * Math.PI)) / 2;
  
  // Determine phase
  let phase: MoonPhase;
  let emoji: string;
  
  if (age < 1.84566) {
    phase = MoonPhase.NEW_MOON;
    emoji = '🌑';
  } else if (age < 5.53699) {
    phase = MoonPhase.WAXING_CRESCENT;
    emoji = '🌒';
  } else if (age < 9.22831) {
    phase = MoonPhase.FIRST_QUARTER;
    emoji = '🌓';
  } else if (age < 12.91963) {
    phase = MoonPhase.WAXING_GIBBOUS;
    emoji = '🌔';
  } else if (age < 16.61096) {
    phase = MoonPhase.FULL_MOON;
    emoji = '🌕';
  } else if (age < 20.30228) {
    phase = MoonPhase.WANING_GIBBOUS;
    emoji = '🌖';
  } else if (age < 23.99361) {
    phase = MoonPhase.LAST_QUARTER;
    emoji = '🌗';
  } else {
    phase = MoonPhase.WANING_CRESCENT;
    emoji = '🌘';
  }
  
  // Check if it's a full moon (within 1 day of peak)
  const isFullMoon = phase === MoonPhase.FULL_MOON;
  
  // Calculate days until next full moon
  const fullMoonAge = 14.765; // Middle of full moon phase
  let daysUntilFullMoon: number;
  
  if (age < fullMoonAge) {
    daysUntilFullMoon = fullMoonAge - age;
  } else {
    daysUntilFullMoon = (lunarCycle - age) + fullMoonAge;
  }
  
  return {
    phase,
    illumination: Math.round(illumination * 100) / 100,
    age: Math.round(age * 100) / 100,
    isFullMoon,
    daysUntilFullMoon: Math.round(daysUntilFullMoon * 10) / 10,
    emoji,
  };
}

/**
 * Check if today is a Full Moon trading day
 */
export function isFullMoonToday(date: Date = new Date()): boolean {
  const moonInfo = calculateMoonPhase(date);
  return moonInfo.isFullMoon;
}

/**
 * Get a human-readable description of the moon phase
 */
export function getMoonPhaseDescription(moonInfo: MoonPhaseInfo): string {
  return `${moonInfo.emoji} ${moonInfo.phase} - ${(moonInfo.illumination * 100).toFixed(0)}% illuminated (Day ${moonInfo.age.toFixed(1)} of cycle)`;
}
