/**
 * Chaos Engine
 *
 * Simulates real-world production issues to validate frontend resilience.
 * Features:
 * - Anniversary bonus events
 * - Silent failures
 * - Conflict simulation
 * - Random latency injection
 */

export enum ChaosMode {
  NORMAL = 'normal',
  SILENT_FAILURE = 'silent_failure',
  CONFLICT = 'conflict',
}

interface ChaosConfig {
  mode: ChaosMode;
  silentFailureRate: number; // 0-1, default 0.05
  conflictRate: number; // 0-1, default 0.1
  latencyMs: { min: number; max: number }; // default 0-500
  anniversaryBonusEnabled: boolean;
  anniversaryBonusAmount: number; // default 5
  anniversaryBonusIntervalMs: number; // default 30000 (30 seconds)
}

/**
 * Get default chaos configuration
 */
export function getDefaultChaosConfig(): ChaosConfig {
  return {
    mode: ChaosMode.NORMAL,
    silentFailureRate: 0.05,
    conflictRate: 0.1,
    latencyMs: { min: 0, max: 500 },
    anniversaryBonusEnabled: true,
    anniversaryBonusAmount: 5,
    anniversaryBonusIntervalMs: 30000,
  };
}

class ChaosEngine {
  private config: ChaosConfig;
  private lastBonusTime: number = 0;

  constructor(config: Partial<ChaosConfig> = {}) {
    this.config = { ...getDefaultChaosConfig(), ...config };
  }

  /**
   * Set chaos mode
   */
  setMode(mode: ChaosMode): void {
    this.config.mode = mode;
  }

  /**
   * Get current mode
   */
  getMode(): ChaosMode {
    return this.config.mode;
  }

  /**
   * Update config
   */
  updateConfig(config: Partial<ChaosConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Simulate random latency
   */
  async addLatency(): Promise<void> {
    const latency =
      Math.random() * (this.config.latencyMs.max - this.config.latencyMs.min) +
      this.config.latencyMs.min;
    await new Promise((resolve) => setTimeout(resolve, latency));
  }

  /**
   * Determine if a request should silently fail
   */
  shouldSilentlyFail(): boolean {
    if (this.config.mode === ChaosMode.SILENT_FAILURE) {
      return true;
    }
    return Math.random() < this.config.silentFailureRate;
  }

  /**
   * Determine if a request should conflict
   */
  shouldConflict(): boolean {
    if (this.config.mode === ChaosMode.CONFLICT) {
      return true;
    }
    return Math.random() < this.config.conflictRate;
  }

  /**
   * Check if anniversary bonus should trigger
   */
  shouldTriggerAnniversaryBonus(): boolean {
    if (!this.config.anniversaryBonusEnabled) {
      return false;
    }

    const now = Date.now();
    if (now - this.lastBonusTime > this.config.anniversaryBonusIntervalMs) {
      this.lastBonusTime = now;
      return true;
    }

    return false;
  }

  /**
   * Get anniversary bonus amount
   */
  getAnniversaryBonusAmount(): number {
    return this.config.anniversaryBonusAmount;
  }

  /**
   * Reset chaos engine
   */
  reset(): void {
    this.config = getDefaultChaosConfig();
    this.lastBonusTime = 0;
  }
}

/**
 * Singleton instance of chaos engine
 */
let chaosEngineInstance: ChaosEngine | null = null;

/**
 * Get or create chaos engine instance
 */
export function getChaosEngine(config?: Partial<ChaosConfig>): ChaosEngine {
  if (!chaosEngineInstance) {
    chaosEngineInstance = new ChaosEngine(config);
  }
  return chaosEngineInstance;
}

/**
 * Reset chaos engine (for testing)
 */
export function resetChaosEngine(): void {
  chaosEngineInstance = null;
}
