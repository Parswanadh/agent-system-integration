/**
 * Centralized configuration for the integration layer
 */

import type {
  AgentConfig,
  IntegrationConfig,
  CoordinationConfig,
  MemoryConfig,
  RouterConfig,
  VerificationConfig,
  ArgumentationConfig,
} from './types.js';

// ============================================================================
// Default Configuration
// ============================================================================

/**
 * Default memory configuration
 */
export const DEFAULT_MEMORY_CONFIG: MemoryConfig = {
  enabled: true,
  defaultLayer: 'short-term' as any,
  retention: {
    working: 30 * 60 * 1000,      // 30 minutes
    shortTerm: 7 * 24 * 60 * 60 * 1000,  // 7 days
    longTerm: 365 * 24 * 60 * 60 * 1000, // 1 year
  },
};

/**
 * Default router configuration
 */
export const DEFAULT_ROUTER_CONFIG: RouterConfig = {
  enabled: true,
  defaultConstraints: {
    maxCost: 0.1,
    maxLatency: 5000,
    minQuality: 0.6,
    allowFallback: true,
  },
  budget: 10.0, // $10 daily budget
};

/**
 * Default verification configuration
 */
export const DEFAULT_VERIFICATION_CONFIG: VerificationConfig = {
  enabled: true,
  autoVerify: true,
  timeout: 60000, // 1 minute
};

/**
 * Default argumentation configuration
 */
export const DEFAULT_ARGUMENTATION_CONFIG: ArgumentationConfig = {
  enabled: true,
  maxRounds: 5,
  consensusThreshold: 0.85,
};

/**
 * Default coordination configuration
 */
export const DEFAULT_COORDINATION_CONFIG: CoordinationConfig = {
  enabled: true,
  autoRegister: true,
  heartbeatInterval: 30000, // 30 seconds
};

/**
 * Default agent configuration
 */
export const DEFAULT_AGENT_CONFIG: AgentConfig = {
  id: 'agent-default',
  name: 'Default Agent',
  capabilities: [],
  memory: DEFAULT_MEMORY_CONFIG,
  router: DEFAULT_ROUTER_CONFIG,
  verification: DEFAULT_VERIFICATION_CONFIG,
  argumentation: DEFAULT_ARGUMENTATION_CONFIG,
  coordination: DEFAULT_COORDINATION_CONFIG,
};

// ============================================================================
// Environment Variables
// ============================================================================

/**
 * Get environment variable with optional default
 */
function getEnv(key: string, defaultValue?: string): string | undefined {
  return process.env[key] || defaultValue;
}

/**
 * Get boolean environment variable
 */
function getEnvBoolean(key: string, defaultValue: boolean = false): boolean {
  const value = process.env[key];
  if (value === undefined) return defaultValue;
  return value === 'true' || value === '1';
}

/**
 * Get number environment variable
 */
function getEnvNumber(key: string, defaultValue?: number): number | undefined {
  const value = process.env[key];
  if (value === undefined) return defaultValue;
  const num = parseInt(value, 10);
  return isNaN(num) ? defaultValue : num;
}

/**
 * Configuration from environment variables
 */
export const ENV_CONFIG = {
  // Debug mode
  debug: getEnvBoolean('AGENT_SYSTEM_DEBUG', false),

  // Log level
  logLevel: (getEnv('AGENT_SYSTEM_LOG_LEVEL', 'info') as 'debug' | 'info' | 'warn' | 'error'),

  // Monitoring
  monitoring: getEnvBoolean('AGENT_SYSTEM_MONITORING', false),

  // Memory configuration
  memory: {
    enabled: getEnvBoolean('MEMORY_ENABLED', true),
    vectorStoreType: getEnv('VECTOR_STORE_TYPE', 'memory'),
    embeddingProvider: getEnv('EMBEDDING_PROVIDER', 'openai'),
    openaiApiKey: getEnv('OPENAI_API_KEY'),
    weaviateUrl: getEnv('WEAVIATE_URL'),
    pineconeApiKey: getEnv('PINECONE_API_KEY'),
    pineconeIndex: getEnv('PINECONE_INDEX'),
  },

  // Router configuration
  router: {
    enabled: getEnvBoolean('ROUTER_ENABLED', true),
    anthropicApiKey: getEnv('ANTHROPIC_API_KEY'),
    openaiApiKey: getEnv('OPENAI_API_KEY'),
    ollamaEndpoint: getEnv('OLLAMA_ENDPOINT', 'http://localhost:11434'),
    defaultBudget: getEnvNumber('ROUTER_BUDGET', 10.0),
  },

  // Coordination configuration
  coordination: {
    enabled: getEnvBoolean('COORDINATION_ENABLED', true),
    redisUrl: getEnv('REDIS_URL', 'redis://localhost:6379'),
    backend: getEnv('COORDINATION_BACKEND', 'memory'),
  },

  // Verification configuration
  verification: {
    enabled: getEnvBoolean('VERIFICATION_ENABLED', true),
    autoVerify: getEnvBoolean('VERIFICATION_AUTO_VERIFY', true),
    defaultTimeout: getEnvNumber('VERIFICATION_TIMEOUT', 60000),
  },

  // Argumentation configuration
  argumentation: {
    enabled: getEnvBoolean('ARGUMENTATION_ENABLED', true),
    maxRounds: getEnvNumber('ARGUMENTATION_MAX_ROUNDS', 5) || 5,
    consensusThreshold: (getEnvNumber('ARGUMENTATION_CONSENSUS_THRESHOLD', 85) || 85) / 100,
  },
};

// ============================================================================
// Configuration Builder
// ============================================================================

/**
 * Build agent configuration with defaults and overrides
 */
export function buildAgentConfig(
  id: string,
  name: string,
  capabilities: string[],
  overrides?: Partial<AgentConfig>
): AgentConfig {
  const config: AgentConfig = {
    id,
    name,
    capabilities,
    memory: { ...DEFAULT_MEMORY_CONFIG },
    router: { ...DEFAULT_ROUTER_CONFIG },
    verification: { ...DEFAULT_VERIFICATION_CONFIG },
    argumentation: { ...DEFAULT_ARGUMENTATION_CONFIG },
    coordination: { ...DEFAULT_COORDINATION_CONFIG },
  };

  // Apply environment overrides
  if (ENV_CONFIG.memory?.enabled === false) {
    config.memory!.enabled = false;
  }
  if (ENV_CONFIG.router?.enabled === false) {
    config.router!.enabled = false;
  }
  if (ENV_CONFIG.verification?.enabled === false) {
    config.verification!.enabled = false;
  }
  if (ENV_CONFIG.argumentation?.enabled === false) {
    config.argumentation!.enabled = false;
  }
  if (ENV_CONFIG.coordination?.enabled === false) {
    config.coordination!.enabled = false;
  }

  // Apply user overrides
  if (overrides) {
    if (overrides.memory) {
      config.memory = { ...config.memory, ...overrides.memory };
    }
    if (overrides.router) {
      config.router = { ...config.router, ...overrides.router };
    }
    if (overrides.verification) {
      config.verification = { ...config.verification, ...overrides.verification };
    }
    if (overrides.argumentation) {
      config.argumentation = { ...config.argumentation, ...overrides.argumentation };
    }
    if (overrides.coordination) {
      config.coordination = { ...config.coordination, ...overrides.coordination };
    }
    if (overrides.metadata) {
      config.metadata = { ...overrides.metadata };
    }
  }

  return config;
}

/**
 * Validate configuration
 */
export function validateConfig(config: IntegrationConfig): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  // Validate agents
  if (!config.agents || config.agents.length === 0) {
    errors.push('At least one agent must be configured');
  }

  // Validate each agent
  for (const agent of config.agents) {
    if (!agent.id) {
      errors.push('Agent must have an ID');
    }
    if (!agent.name) {
      errors.push(`Agent ${agent.id} must have a name`);
    }
    if (!agent.capabilities || agent.capabilities.length === 0) {
      errors.push(`Agent ${agent.id} must have at least one capability`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Create configuration from multiple sources
 * Priority: user config > environment > defaults
 */
export function createConfig(userConfig?: Partial<IntegrationConfig>): IntegrationConfig {
  const config: IntegrationConfig = {
    agents: [],
    settings: {
      debug: ENV_CONFIG.debug,
      logLevel: ENV_CONFIG.logLevel,
      monitoring: ENV_CONFIG.monitoring,
    },
  };

  // Apply user configuration
  if (userConfig) {
    if (userConfig.agents) {
      config.agents = userConfig.agents.map(agent =>
        buildAgentConfig(agent.id, agent.name, agent.capabilities, agent)
      );
    }
    if (userConfig.settings) {
      config.settings = { ...config.settings, ...userConfig.settings };
    }
  }

  return config;
}
