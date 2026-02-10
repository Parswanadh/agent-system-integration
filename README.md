# Agent System Integration Layer

> "The integration layer is what makes this a unified system instead of 6 separate components."

The integration layer that connects all agent system components into a cohesive, production-ready system.

## Overview

This project provides the glue code that integrates:

1. **Memory MCP Server** - Persistent hierarchical memory with semantic search
2. **Meta-Reasoning Selector** - Strategic reasoning approach selection
3. **SLM Router** - Intelligent model routing for cost optimization
4. **Coordination MCP** - Multi-agent communication and task distribution
5. **Verification Framework** - Long-horizon task verification with milestones
6. **Argumentation Framework** - Adversarial debate for truth discovery

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     SYSTEM ORCHESTRATOR                        │
│  • Initializes all MCP servers                                 │
│  • Coordinates between components                             │
│  • Manages agent lifecycle                                    │
└─────────────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┬───────────────┐
        │                   │                   │               │
        ▼                   ▼                   ▼               ▼
┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌──────────┐
│   MEMORY     │   │   ROUTER     │   │ COORDINATION  │   │ VERIFIER │
│   MCP        │   │   SLM-First  │   │   MCP         │   │          │
└──────────────┘   └──────────────┘   └──────────────┘   └──────────┘
        │                   │                   │               │
        └───────────────────┴───────────────────┴───────────────┘
                            │
                            ▼
                  ┌──────────────────┐
                  │  AGENT WRAPPER   │
                  │  • Memory        │
                  │  • Routing       │
                  │  • Coordination  │
                  │  • Verification  │
                  │  • Argumentation │
                  └──────────────────┘
```

## Installation

```bash
npm install @anthropic-ai/agent-system-integration
```

### Peer Dependencies

The integration layer works with any combination of the following components (all optional):

```bash
npm install @anthropic-ai/memory-mcp-server
npm install @anthropic-ai/coordination-mcp
npm install long-horizon-verification
npm install argumentation-framework
```

## Quick Start

### Basic Usage

```typescript
import { initializeSystem, createAndInitializeAgent } from '@anthropic-ai/agent-system-integration';

// Initialize the system
const system = await initializeSystem({
  agents: [{
    id: 'my-agent',
    name: 'My Agent',
    capabilities: ['coding', 'analysis'],
  }],
  settings: {
    debug: true,
    logLevel: 'info',
  },
});

// Create and initialize an agent
const agent = await createAndInitializeAgent(
  'my-agent',
  'My Agent',
  ['coding', 'analysis'],
  system
);

// Execute a task (uses memory, routing, and verification)
const result = await agent.executeTask(
  'Explain the benefits of TypeScript',
  { verify: true, storeResult: true }
);

console.log(result.result);
console.log(`Model: ${result.routing?.model.name}`);
console.log(`Cost: $${result.routing?.performance.cost.toFixed(6)}`);

// Cleanup
await agent.cleanup();
await system.shutdown();
```

### Using Individual Components

```typescript
import { SystemOrchestrator } from '@anthropic-ai/agent-system-integration';

const orchestrator = new SystemOrchestrator();
await orchestrator.initialize();

// Access components directly
const memory = orchestrator.getMemory();
const router = orchestrator.getRouter();
const coordination = orchestrator.getCoordination();
// ...

// Use memory
await memory?.store('Important information', {
  importance: 0.9,
  tags: ['important'],
});

const memories = await memory?.search('information');

// Use router
const response = await router?.route({
  task: 'What is the capital of France?',
});

console.log(response?.result);

await orchestrator.shutdown();
```

## Core Concepts

### System Orchestrator

The `SystemOrchestrator` is the main entry point that:

- Initializes all available components
- Provides access to component interfaces
- Manages system lifecycle and health
- Handles graceful shutdown

```typescript
import { SystemOrchestrator } from '@anthropic-ai/agent-system-integration';

const orchestrator = new SystemOrchestrator(config);
const result = await orchestrator.initialize();

if (!result.success) {
  console.error('Initialization failed:', result.errors);
}

// Check health
const health = await orchestrator.getHealthStatus();
console.log(health.status); // 'healthy' | 'degraded' | 'unhealthy'

// Get components
const memory = orchestrator.getMemory();
const router = orchestrator.getRouter();
// ...

// Shutdown
await orchestrator.shutdown();
```

### Agent Wrapper

The `AgentWrapper` class integrates all components for a single agent:

- **Memory Operations** - Store and recall information
- **Router Operations** - Route tasks to appropriate models
- **Coordination Operations** - Communicate with other agents
- **Verification Operations** - Verify task completion
- **Argumentation Operations** - Debate propositions

```typescript
import { AgentWrapper } from '@anthropic-ai/agent-system-integration';

const agent = new AgentWrapper(
  'agent-1',
  'Research Agent',
  ['research', 'analysis'],
  {
    memory: { enabled: true, defaultLayer: 'short-term' },
    router: { enabled: true },
    coordination: { enabled: true },
    verification: { enabled: true },
    argumentation: { enabled: true },
  }
);

await agent.initialize({ memory, router, coordination, verification, argumentation });

// Use integrated features
await agent.remember('User prefers concise responses');
const memories = await agent.recall('preferences');

const result = await agent.executeTask('Research topic X', {
  verify: true,
  storeResult: true,
});

// Collaborate with other agents
const collab = await agent.collaborate('Design API', {
  requiredCapabilities: ['coding', 'architecture'],
  debate: true,
  proposition: 'REST is best for APIs',
});

await agent.cleanup();
```

## Configuration

### Environment Variables

```bash
# Debug mode
AGENT_SYSTEM_DEBUG=true
AGENT_SYSTEM_LOG_LEVEL=info

# Memory Configuration
MEMORY_ENABLED=true
VECTOR_STORE_TYPE=memory
EMBEDDING_PROVIDER=openai
OPENAI_API_KEY=your-key

# Router Configuration
ROUTER_ENABLED=true
ANTHROPIC_API_KEY=your-key
ROUTER_BUDGET=10.0

# Coordination Configuration
COORDINATION_ENABLED=true
REDIS_URL=redis://localhost:6379
COORDINATION_BACKEND=memory

# Verification Configuration
VERIFICATION_ENABLED=true
VERIFICATION_AUTO_VERIFY=true

# Argumentation Configuration
ARGUMENTATION_ENABLED=true
ARGUMENTATION_MAX_ROUNDS=5
ARGUMENTATION_CONSENSUS_THRESHOLD=0.85
```

### Programmatic Configuration

```typescript
import { buildAgentConfig } from '@anthropic-ai/agent-system-integration';

const config = buildAgentConfig(
  'agent-1',
  'My Agent',
  ['coding'],
  {
    memory: {
      enabled: true,
      defaultLayer: 'long-term',
      retention: {
        working: 60 * 60 * 1000,  // 1 hour
        shortTerm: 30 * 24 * 60 * 60 * 1000,  // 30 days
      },
    },
    router: {
      enabled: true,
      defaultConstraints: {
        maxCost: 0.01,
        maxLatency: 1000,
        minQuality: 0.8,
      },
    },
  }
);
```

## API Reference

### System Orchestrator

#### `constructor(config?: Partial<IntegrationConfig>)`

Create a new orchestrator instance.

#### `initialize(): Promise<SystemInitResult>`

Initialize all system components.

#### `getMemory(): IMemoryComponent | undefined`

Get the memory component.

#### `getRouter(): IRouterComponent | undefined`

Get the router component.

#### `getCoordination(): ICoordinationComponent | undefined`

Get the coordination component.

#### `getVerification(): IVerificationComponent | undefined`

Get the verification component.

#### `getArgumentation(): IArgumentationComponent | undefined`

Get the argumentation component.

#### `getHealthStatus(): Promise<{status, components}>`

Get system health status.

#### `shutdown(): Promise<void>`

Shutdown all components.

### Agent Wrapper

#### `constructor(id, name, capabilities, config?)`

Create a new agent wrapper.

#### `initialize(components): Promise<void>`

Initialize with component references.

#### `remember(content, options?): Promise<Memory>`

Store information in memory.

#### `recall(query, options?): Promise<Memory[]>`

Search memory for information.

#### `getContextForTask(task, context?): Promise<{memories, summary}>`

Get relevant context for a task.

#### `executeTask(task, options?): Promise<{result, routing, verification}>`

Execute a task with full integration.

#### `collaborate(task, options?): Promise<{myResult, collaborativeResults, debateResult}>`

Collaborate with other agents.

#### `cleanup(): Promise<void>`

Cleanup agent resources.

## Examples

See the `examples/` directory for complete examples:

- `integrated-agent.ts` - Full integration example
- `run orchestrator.ts` - System orchestrator example

Run examples:

```bash
npm run example:integrated
npm run example:orchestrator
```

## Component Integration

### Memory MCP Integration

```typescript
const memory = orchestrator.getMemory();

// Store memories
await memory.store('Important fact', {
  importance: 0.9,
  tags: ['fact'],
  layer: 'long-term',
});

// Search memories
const results = await memory.search('fact', {
  limit: 10,
  minRelevance: 0.5,
});

// Recall context
const context = await memory.recall('Help with debugging code', {
  context: 'React application',
  limit: 10,
});
```

### Router Integration

```typescript
const router = orchestrator.getRouter();

// Route a task
const response = await router.route({
  task: 'Write a function to parse JSON',
  constraints: {
    maxCost: 0.01,
    maxLatency: 2000,
    preferredModel: 'claude-3-5-sonnet',
  },
});

console.log(response.model.name);  // Selected model
console.log(response.routing.reasoning);  // Why selected
console.log(response.performance.cost);  // Actual cost
```

### Coordination Integration

```typescript
const coordination = orchestrator.getCoordination();

// Register agents
await coordination.registerAgent('agent-1', ['coding', 'testing']);

// Send messages
await coordination.sendMessage('agent-1', 'agent-2', {
  type: 'request',
  content: 'Please review this code',
});

// Create tasks
const taskId = await coordination.createTask(
  'Implement authentication',
  ['coding', 'security']
);

// Claim and complete tasks
await coordination.claimTask(taskId, 'agent-1');
await coordination.completeTask(taskId, { success: true });
```

### Verification Integration

```typescript
const verification = orchestrator.getVerification();

// Define verification task
const taskId = await verification.defineTask({
  name: 'Deploy to Production',
  description: 'Verify deployment process',
});

// Add milestones
await verification.addMilestone(taskId, {
  id: 'tests',
  name: 'Tests Pass',
  verificationFn: verifications.testsPass('**/*.test.ts', 0.8),
  weight: 2.0,
});

// Execute verification
const result = await verification.executeTask(taskId);
console.log(`Score: ${result.cumulativeScore}`);
console.log(`Completed: ${result.completedMilestones}/${result.totalMilestones}`);
```

### Argumentation Integration

```typescript
const argumentation = orchestrator.getArgumentation();

// Start a debate
const debateId = await argumentation.startDebate(
  'AI will achieve human-level reasoning by 2030',
  5  // max rounds
);

// Subscribe to events
argumentation.onEvent(debateId, (event) => {
  console.log('Event:', event.type, event.data);
});

// Get result
const result = await argumentation.getResult(debateId);
console.log(`Truth: ${result.truth}`);
console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
```

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Watch mode
npm run watch

# Run tests
npm test

# Run tests with UI
npm run test:ui

# Coverage report
npm run test:coverage

# Lint code
npm run lint

# Format code
npm run format
```

## License

MIT

## Contributing

Contributions welcome! Please read our contributing guidelines before submitting PRs.

---

**The integration layer is what makes this a unified system instead of 6 separate components.**
