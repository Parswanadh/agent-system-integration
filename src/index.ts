/**
 * Agent System Integration Layer
 *
 * The main entry point for the integration layer that connects all components:
 * - Memory MCP Server
 * - Meta-Reasoning Selector
 * - SLM Router
 * - Coordination MCP
 * - Verification Framework
 * - Argumentation Framework
 */

// Re-export all types
export * from './types.js';

// Re-export configuration
export * from './config.js';

// Export main orchestrator
export {
  SystemOrchestrator,
  type IMemoryComponent,
  type IRouterComponent,
  type ICoordinationComponent,
  type IVerificationComponent,
  type IArgumentationComponent,
} from './orchestrator.js';

// Export agent wrapper
export {
  AgentWrapper,
  createAgent,
  createAgentsFromConfig,
} from './agent-wrapper.js';

// ============================================================================
// Convenience Functions
// ============================================================================

import { SystemOrchestrator } from './orchestrator.js';
import { AgentWrapper, createAgent, createAgentsFromConfig } from './agent-wrapper.js';
import type { IntegrationConfig, AgentConfig } from './types.js';
import { createConfig } from './config.js';

/**
 * Quick start function to initialize the system with default configuration
 */
export async function initializeSystem(
  config?: Partial<IntegrationConfig>
): Promise<SystemOrchestrator> {
  const orchestrator = new SystemOrchestrator(config);
  const result = await orchestrator.initialize();

  if (!result.success) {
    throw new Error(
      `System initialization failed: ${result.errors.map(e => e.error).join(', ')}`
    );
  }

  return orchestrator;
}

/**
 * Create and initialize an agent with common defaults
 */
export async function createAndInitializeAgent(
  id: string,
  name: string,
  capabilities: string[],
  orchestrator: SystemOrchestrator,
  config?: Partial<AgentConfig>
): Promise<AgentWrapper> {
  const agent = createAgent(id, name, capabilities, config);

  // Initialize with available components
  await agent.initialize({
    memory: orchestrator.getMemory(),
    router: orchestrator.getRouter(),
    coordination: orchestrator.getCoordination(),
    verification: orchestrator.getVerification(),
    argumentation: orchestrator.getArgumentation(),
  });

  return agent;
}
