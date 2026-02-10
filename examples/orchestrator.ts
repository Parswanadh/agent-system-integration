/**
 * Example: System Orchestrator
 *
 * This example demonstrates the SystemOrchestrator class which:
 * - Initializes all MCP servers
 * - Coordinates between components
 * - Manages agent lifecycle
 */

import { SystemOrchestrator } from '../src/orchestrator.js';
import { createAgent, createAgentsFromConfig } from '../src/agent-wrapper.js';
import type { AgentConfig } from '../src/types.js';

// ============================================================================
// Main Example
// ============================================================================

async function main() {
  console.log('=== System Orchestrator Example ===\n');

  // Create orchestrator with configuration
  const orchestrator = new SystemOrchestrator({
    agents: [
      {
        id: 'planner',
        name: 'Planner Agent',
        capabilities: ['planning', 'architecture', 'coordination'],
        metadata: {
          role: 'Team Lead',
          model: 'claude-opus-4-6',
        },
      },
      {
        id: 'developer',
        name: 'Developer Agent',
        capabilities: ['coding', 'testing', 'debugging'],
        metadata: {
          role: 'Developer',
          model: 'claude-sonnet-4-5',
        },
      },
      {
        id: 'researcher',
        name: 'Researcher Agent',
        capabilities: ['research', 'analysis', 'writing'],
        metadata: {
          role: 'Researcher',
          model: 'claude-sonnet-4-5',
        },
      },
    ],
    settings: {
      debug: true,
      logLevel: 'info',
      monitoring: true,
    },
  });

  console.log('1. Initializing system...');
  const initResult = await orchestrator.initialize();

  console.log('   Initialization Result:');
  console.log(`   Success: ${initResult.success}`);
  console.log(`   Components: ${initResult.components.join(', ')}`);
  if (initResult.errors.length > 0) {
    console.log(`   Errors:`);
    initResult.errors.forEach(err => {
      console.log(`     - ${err.component}: ${err.error}`);
    });
  }
  console.log();

  // Check health status
  console.log('2. Checking system health...');
  const health = await orchestrator.getHealthStatus();
  console.log(`   Status: ${health.status}`);
  console.log('   Components:');
  Object.entries(health.components).forEach(([name, active]) => {
    console.log(`     - ${name}: ${active ? '✓' : '✗'}`);
  });
  console.log();

  // Access individual components
  console.log('3. Accessing components...');

  const memory = orchestrator.getMemory();
  console.log(`   Memory component: ${memory ? 'Available' : 'Not available'}`);

  const router = orchestrator.getRouter();
  console.log(`   Router component: ${router ? 'Available' : 'Not available'}`);

  const coordination = orchestrator.getCoordination();
  console.log(`   Coordination component: ${coordination ? 'Available' : 'Not available'}`);

  const verification = orchestrator.getVerification();
  console.log(`   Verification component: ${verification ? 'Available' : 'Not available'}`);

  const argumentation = orchestrator.getArgumentation();
  console.log(`   Argumentation component: ${argumentation ? 'Available' : 'Not available'}`);
  console.log();

  // Example: Using memory component
  if (memory) {
    console.log('4. Using memory component...');
    try {
      const stored = await memory.store(
        'Orchestrator example: System initialized successfully',
        {
          importance: 0.8,
          tags: ['example', 'orchestrator', 'system'],
          layer: 'working',
        }
      );
      console.log(`   ✓ Stored memory: ${stored.id}`);

      const searched = await memory.search('orchestrator');
      console.log(`   ✓ Found ${searched.length} memories`);
    } catch (error) {
      console.log(`   ! Memory operation failed: ${error}`);
    }
    console.log();
  }

  // Example: Using router component
  if (router) {
    console.log('5. Using router component...');
    try {
      const result = await router.route({
        task: 'What is the best way to organize a multi-agent system?',
      });
      console.log(`   ✓ Routed to: ${result.model.name}`);
      console.log(`   ✓ Result: ${result.result.substring(0, 100)}...`);
    } catch (error) {
      console.log(`   ! Router operation failed: ${error}`);
    }
    console.log();
  }

  // Example: Using coordination component
  if (coordination) {
    console.log('6. Using coordination component...');
    try {
      // Register agents
      await coordination.registerAgent(
        'planner',
        ['planning', 'architecture', 'coordination'],
        { role: 'Team Lead' }
      );
      console.log('   ✓ Registered planner agent');

      await coordination.registerAgent(
        'developer',
        ['coding', 'testing', 'debugging'],
        { role: 'Developer' }
      );
      console.log('   ✓ Registered developer agent');

      // Discover agents
      const agents = await coordination.discoverAgents('coding');
      console.log(`   ✓ Found ${agents.length} agents with 'coding' capability`);

      // Create a task
      const taskId = await coordination.createTask(
        'Implement user authentication',
        ['coding', 'security']
      );
      console.log(`   ✓ Created task: ${taskId}`);

      // Get tasks
      const tasks = await coordination.getTasks('developer');
      console.log(`   ✓ Developer has ${tasks.length} tasks`);
    } catch (error) {
      console.log(`   ! Coordination operation failed: ${error}`);
    }
    console.log();
  }

  // Example: Using verification component
  if (verification) {
    console.log('7. Using verification component...');
    try {
      const taskId = await verification.defineTask({
        name: 'Example Verification',
        description: 'Verify the orchestrator example works correctly',
      });
      console.log(`   ✓ Defined verification task: ${taskId}`);

      const progress = await verification.getProgress(taskId);
      console.log(`   ✓ Task progress: ${JSON.stringify(progress).substring(0, 100)}...`);
    } catch (error) {
      console.log(`   ! Verification operation failed: ${error}`);
    }
    console.log();
  }

  // Example: Using argumentation component
  if (argumentation) {
    console.log('8. Using argumentation component...');
    try {
      const debateId = await argumentation.startDebate(
        'Multi-agent systems are superior to single-agent systems',
        3
      );
      console.log(`   ✓ Started debate: ${debateId}`);

      const result = await argumentation.getResult(debateId);
      console.log(`   ✓ Debate confidence: ${(result.confidence * 100).toFixed(1)}%`);
      console.log(`   ✓ Truth: ${result.truth.substring(0, 100)}...`);
    } catch (error) {
      console.log(`   ! Argumentation operation failed: ${error}`);
    }
    console.log();
  }

  // Example: Creating wrapped agents
  console.log('9. Creating wrapped agents...');
  const agentConfigs: AgentConfig[] = [
    {
      id: 'planner',
      name: 'Planner Agent',
      capabilities: ['planning', 'architecture'],
    },
    {
      id: 'developer',
      name: 'Developer Agent',
      capabilities: ['coding', 'testing'],
    },
  ];

  const agents = createAgentsFromConfig(agentConfigs);
  console.log(`   ✓ Created ${agents.length} wrapped agents`);

  // Initialize agents with components
  for (const agent of agents) {
    await agent.initialize({
      memory,
      router,
      coordination,
      verification,
      argumentation,
    });
    console.log(`   ✓ Initialized ${agent.getName()}`);
  }
  console.log();

  // Example: Agent executing task
  console.log('10. Agent executing integrated task...');
  const developerAgent = agents.find(a => a.getId() === 'developer');
  if (developerAgent) {
    const result = await developerAgent.executeTask(
      'Write a TypeScript function to validate email addresses',
      {
        verify: true,
        storeResult: true,
      }
    );
    console.log(`   ✓ Task completed`);
    console.log(`   ✓ Result length: ${result.result.length} characters`);
    if (result.routing) {
      console.log(`   ✓ Model: ${result.routing.model.name}`);
    }
    if (result.verification) {
      console.log(`   ✓ Verification score: ${result.verification.cumulativeScore.toFixed(2)}`);
    }
  }
  console.log();

  // Cleanup
  console.log('11. Cleaning up...');
  for (const agent of agents) {
    await agent.cleanup();
    console.log(`   ✓ Cleaned up ${agent.getName()}`);
  }

  await orchestrator.shutdown();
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
