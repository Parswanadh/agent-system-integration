/**
 * Example: Integrated Agent using all components
 *
 * This example demonstrates an agent that uses all integrated components:
 * - Memory MCP for persistence
 * - SLM Router for model selection
 * - Coordination MCP for messaging
 * - Verification Framework for task tracking
 * - Argumentation Framework for debate
 */

import { initializeSystem, createAndInitializeAgent } from '../src/index.js';

// ============================================================================
// Main Example
// ============================================================================

async function main() {
  console.log('=== Agent System Integration Example ===\n');

  // Initialize the system with all components
  console.log('1. Initializing system...');
  const system = await initializeSystem({
    agents: [
      {
        id: 'research-agent',
        name: 'Research Agent',
        capabilities: ['research', 'analysis', 'writing'],
        memory: {
          enabled: true,
          defaultLayer: 'short-term',
        },
        router: {
          enabled: true,
          defaultConstraints: {
            maxCost: 0.05,
            maxLatency: 3000,
          },
        },
        coordination: {
          enabled: true,
          autoRegister: true,
        },
        verification: {
          enabled: true,
          autoVerify: true,
        },
        argumentation: {
          enabled: true,
          maxRounds: 3,
        },
      },
    ],
    settings: {
      debug: true,
      logLevel: 'info',
    },
  });

  console.log('   System initialized successfully!\n');

  // Check system health
  const health = await system.getHealthStatus();
  console.log('2. System Health:');
  console.log(`   Status: ${health.status}`);
  console.log(`   Components: ${Object.entries(health.components)
    .filter(([_, active]) => active)
    .map(([name]) => name)
    .join(', ')}\n`);

  // Create and initialize agent
  console.log('3. Creating agent...');
  const agent = await createAndInitializeAgent(
    'research-agent',
    'Research Agent',
    ['research', 'analysis', 'writing'],
    system,
    {
      memory: {
        enabled: true,
        defaultLayer: 'short-term',
      },
    }
  );

  console.log(`   Agent created: ${agent.getName()} (${agent.getId()})`);
  console.log(`   Capabilities: ${agent.getCapabilities().join(', ')}\n`);

  // Example 1: Store and recall memories
  console.log('4. Memory Operations:');
  await agent.remember(
    'The user prefers concise responses with code examples',
    {
      importance: 0.9,
      tags: ['preferences', 'communication'],
    }
  );
  console.log('   ✓ Stored user preference in memory');

  const recalled = await agent.recall('user preferences');
  console.log(`   ✓ Recalled ${recalled.length} memories about preferences\n`);

  // Example 2: Execute a task with routing
  console.log('5. Task Execution with Routing:');
  const taskResult = await agent.executeTask(
    'Explain the benefits of using TypeScript for large-scale applications',
    {
      context: 'Target audience: senior developers',
      storeResult: true,
    }
  );

  console.log(`   ✓ Task completed`);
  console.log(`   Model used: ${taskResult.routing?.model.name}`);
  console.log(`   Cost: $${taskResult.routing?.performance.cost.toFixed(6)}`);
  console.log(`   Latency: ${taskResult.routing?.performance.latency}ms\n`);

  // Example 3: Collaborative task
  console.log('6. Collaborative Task:');
  const collabResult = await agent.collaborate(
    'Design a REST API for a task management system',
    {
      requiredCapabilities: ['coding', 'architecture'],
      debate: true,
      proposition: 'REST is the best architecture for task management APIs',
    }
  );

  console.log(`   ✓ Agent completed their portion`);
  console.log(`   Result length: ${collabResult.myResult.length} characters`);
  if (collabResult.debateResult) {
    console.log(`   Debate confidence: ${(collabResult.debateResult.confidence * 100).toFixed(1)}%`);
  }
  console.log();

  // Example 4: Create and verify a task
  console.log('7. Task Verification:');
  const verifyTaskId = await agent.createVerificationTask({
    name: 'Code Quality Check',
    description: 'Verify code quality standards are met',
  });

  if (verifyTaskId) {
    console.log(`   ✓ Created verification task: ${verifyTaskId}`);
    const progress = await agent.getVerificationProgress(verifyTaskId);
    console.log(`   ✓ Task progress: ${JSON.stringify(progress)}`);
  }
  console.log();

  // Example 5: Agent coordination
  console.log('8. Agent Coordination:');
  const tasks = await agent.getTasks();
  console.log(`   ✓ Agent has ${tasks.length} tasks`);

  // Example 6: Cleanup
  console.log('9. Cleanup:');
  await agent.cleanup();
  console.log('   ✓ Agent cleaned up');

  await system.shutdown();
  console.log('   ✓ System shutdown complete');
  console.log('\n=== Example Complete ===');
}

// ============================================================================
// Run the example
// ============================================================================

main().catch(error => {
  console.error('Error running example:', error);
  process.exit(1);
});
