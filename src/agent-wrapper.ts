/**
 * Agent Wrapper Class
 *
 * A wrapper class that integrates all components for a single agent:
 * - Uses Memory MCP for persistence
 * - Uses Meta-Reasoning Selector for strategy
 * - Uses SLM Router for model selection
 * - Uses Coordination MCP for messaging
 * - Uses Verification Framework for task tracking
 */

import type {
  AgentId,
  AgentConfig,
  Capability,
  RouterRequest,
  RouterResponse,
  MemoryStoreOptions,
  MemorySearchOptions,
  Memory,
  CoordinatedTask,
  VerificationTaskConfig,
  TaskExecutionResult,
  DebateResult,
  AgentMessage,
} from './types.js';
import { buildAgentConfig } from './config.js';
import type {
  IMemoryComponent,
  IRouterComponent,
  ICoordinationComponent,
  IVerificationComponent,
  IArgumentationComponent,
} from './orchestrator.js';

// ============================================================================
// Agent Wrapper Class
// ============================================================================

/**
 * Integrated agent wrapper that combines all system components
 */
export class AgentWrapper {
  private id: AgentId;
  private name: string;
  private capabilities: Capability[];
  private config: AgentConfig;
  private registered = false;

  // Component references (injected)
  private memory?: IMemoryComponent;
  private router?: IRouterComponent;
  private coordination?: ICoordinationComponent;
  private verification?: IVerificationComponent;
  private argumentation?: IArgumentationComponent;

  constructor(
    id: AgentId,
    name: string,
    capabilities: Capability[],
    config?: Partial<AgentConfig>
  ) {
    this.id = id;
    this.name = name;
    this.capabilities = capabilities;
    this.config = buildAgentConfig(id, name, capabilities, config);
  }

  // ==========================================================================
  // Lifecycle Management
  // ==========================================================================

  /**
   * Initialize the agent with component references
   */
  async initialize(components: {
    memory?: IMemoryComponent;
    router?: IRouterComponent;
    coordination?: ICoordinationComponent;
    verification?: IVerificationComponent;
    argumentation?: IArgumentationComponent;
  }): Promise<void> {
    // Store component references
    this.memory = components.memory;
    this.router = components.router;
    this.coordination = components.coordination;
    this.verification = components.verification;
    this.argumentation = components.argumentation;

    // Register with coordination if enabled
    if (this.config.coordination?.enabled && this.coordination) {
      await this.coordination.registerAgent(
        this.id,
        this.capabilities,
        this.config.metadata
      );
      this.registered = true;
    }

    // Store initial memory about the agent
    if (this.config.memory?.enabled && this.memory) {
      await this.memory.store(
        `Agent ${this.name} (${this.id}) initialized with capabilities: ${this.capabilities.join(', ')}`,
        {
          importance: 0.8,
          tags: ['agent', 'initialization', 'capabilities', ...this.capabilities],
          source: 'system' as any,
          layer: this.config.memory.defaultLayer || ('short-term' as any),
        }
      );
    }
  }

  /**
   * Cleanup agent resources
   */
  async cleanup(): Promise<void> {
    // Unregister from coordination
    if (this.registered && this.coordination) {
      // Coordination component doesn't have unregister, so we just mark as offline
      this.registered = false;
    }

    // Store cleanup memory
    if (this.config.memory?.enabled && this.memory) {
      await this.memory.store(
        `Agent ${this.name} (${this.id}) cleaned up`,
        {
          importance: 0.5,
          tags: ['agent', 'cleanup'],
          source: 'system' as any,
        }
      );
    }
  }

  // ==========================================================================
  // Memory Operations
  // ==========================================================================

  /**
   * Store information in memory
   */
  async remember(content: string, options?: MemoryStoreOptions): Promise<Memory | undefined> {
    if (!this.config.memory?.enabled || !this.memory) {
      return undefined;
    }

    const memory = await this.memory.store(content, {
      ...options,
      tags: [...(options?.tags || []), 'agent:' + this.id],
    });

    return memory;
  }

  /**
   * Search memory for relevant information
   */
  async recall(query: string, options?: MemorySearchOptions): Promise<Memory[]> {
    if (!this.config.memory?.enabled || !this.memory) {
      return [];
    }

    return await this.memory.search(query, options);
  }

  /**
   * Get context-relevant memories for a task
   */
  async getContextForTask(task: string, context?: string): Promise<{
    memories: Memory[];
    summary: string;
  } | undefined> {
    if (!this.config.memory?.enabled || !this.memory) {
      return undefined;
    }

    const result = await this.memory.recall(task, context);
    return {
      memories: result.relevantMemories,
      summary: result.summary,
    };
  }

  // ==========================================================================
  // Router Operations
  // ==========================================================================

  /**
   * Route a task to the appropriate model
   */
  async routeTask(request: RouterRequest): Promise<RouterResponse | undefined> {
    if (!this.config.router?.enabled || !this.router) {
      return undefined;
    }

    // Add agent context to the request
    const enhancedRequest: RouterRequest = {
      ...request,
      metadata: {
        ...request.metadata,
        agentId: this.id,
        agentCapabilities: this.capabilities,
      },
    };

    return await this.router.route(enhancedRequest);
  }

  /**
   * Generate a response using the router
   */
  async generate(prompt: string, context?: string): Promise<string | undefined> {
    const response = await this.routeTask({
      task: prompt,
      context,
      constraints: this.config.router?.defaultConstraints,
    });

    return response?.result;
  }

  // ==========================================================================
  // Coordination Operations
  // ==========================================================================

  /**
   * Send a message to another agent
   */
  async sendMessage(to: AgentId, message: unknown): Promise<void> {
    if (!this.config.coordination?.enabled || !this.coordination) {
      throw new Error('Coordination is not enabled for this agent');
    }

    await this.coordination.sendMessage(this.id, to, message);
  }

  /**
   * Receive messages sent to this agent
   */
  async receiveMessages(): Promise<AgentMessage[]> {
    if (!this.config.coordination?.enabled || !this.coordination) {
      return [];
    }

    const messages = await this.coordination.receiveMessages(this.id);
    return messages as AgentMessage[];
  }

  /**
   * Create a task for other agents to claim
   */
  async createTask(task: string, requiredCapabilities: Capability[]): Promise<string | undefined> {
    if (!this.config.coordination?.enabled || !this.coordination) {
      return undefined;
    }

    return await this.coordination.createTask(task, requiredCapabilities);
  }

  /**
   * Claim a task from the coordination system
   */
  async claimTask(taskId: string): Promise<void> {
    if (!this.config.coordination?.enabled || !this.coordination) {
      throw new Error('Coordination is not enabled for this agent');
    }

    await this.coordination.claimTask(taskId, this.id);
  }

  /**
   * Complete a task
   */
  async completeTask(taskId: string, result: unknown): Promise<void> {
    if (!this.config.coordination?.enabled || !this.coordination) {
      throw new Error('Coordination is not enabled for this agent');
    }

    await this.coordination.completeTask(taskId, result);
  }

  /**
   * Get pending tasks for this agent
   */
  async getTasks(): Promise<CoordinatedTask[]> {
    if (!this.config.coordination?.enabled || !this.coordination) {
      return [];
    }

    return await this.coordination.getTasks(this.id);
  }

  // ==========================================================================
  // Verification Operations
  // ==========================================================================

  /**
   * Create a verification task
   */
  async createVerificationTask(config: VerificationTaskConfig): Promise<string | undefined> {
    if (!this.config.verification?.enabled || !this.verification) {
      return undefined;
    }

    return await this.verification.defineTask(config);
  }

  /**
   * Execute a verification task
   */
  async verify(taskId: string): Promise<TaskExecutionResult | undefined> {
    if (!this.config.verification?.enabled || !this.verification) {
      return undefined;
    }

    return await this.verification.executeTask(taskId);
  }

  /**
   * Get verification progress
   */
  async getVerificationProgress(taskId: string): Promise<unknown | undefined> {
    if (!this.config.verification?.enabled || !this.verification) {
      return undefined;
    }

    return await this.verification.getProgress(taskId);
  }

  // ==========================================================================
  // Argumentation Operations
  // ==========================================================================

  /**
   * Start a debate
   */
  async startDebate(proposition: string, maxRounds?: number): Promise<string | undefined> {
    if (!this.config.argumentation?.enabled || !this.argumentation) {
      return undefined;
    }

    return await this.argumentation.startDebate(proposition, maxRounds);
  }

  /**
   * Get debate result
   */
  async getDebateResult(debateId: string): Promise<DebateResult | undefined> {
    if (!this.config.argumentation?.enabled || !this.argumentation) {
      return undefined;
    }

    return await this.argumentation.getResult(debateId);
  }

  // ==========================================================================
  // High-Level Workflows
  // ==========================================================================

  /**
   * Execute a task with full integration:
   * 1. Recall relevant context from memory
   * 2. Route to appropriate model
   * 3. Generate response
   * 4. Store result in memory
   * 5. Verify if enabled
   */
  async executeTask(task: string, options?: {
    context?: string;
    verify?: boolean;
    storeResult?: boolean;
  }): Promise<{
    result: string;
    routing?: RouterResponse;
    verification?: TaskExecutionResult;
  }> {
    // Step 1: Recall relevant context
    const memoryContext = await this.getContextForTask(task, options?.context);

    // Step 2 & 3: Route and generate
    const routing = await this.routeTask({
      task,
      context: options?.context,
      constraints: this.config.router?.defaultConstraints,
    });

    const result = routing?.result || '';

    // Step 4: Store result in memory
    if (options?.storeResult !== false && this.config.memory?.enabled) {
      await this.remember(
        `Task: ${task}\nResult: ${result}`,
        {
          importance: 0.7,
          tags: ['task', 'execution', 'result'],
        }
      );
    }

    // Step 5: Verify if enabled
    let verification: TaskExecutionResult | undefined;
    if (options?.verify && this.config.verification?.enabled && this.verification) {
      // Create a simple verification task
      const taskId = await this.createVerificationTask({
        name: `Verify: ${task.substring(0, 50)}`,
        description: task,
      });

      if (taskId) {
        verification = await this.verify(taskId);
      }
    }

    return {
      result,
      routing,
      verification,
    };
  }

  /**
   * Collaborate with other agents on a task
   */
  async collaborate(task: string, options?: {
    requiredCapabilities?: Capability[];
    debate?: boolean;
    proposition?: string;
  }): Promise<{
    myResult: string;
    collaborativeResults?: Map<AgentId, string>;
    debateResult?: DebateResult;
  }> {
    // Execute my part
    const { result: myResult } = await this.executeTask(task);

    const collaborativeResults = new Map<AgentId, string>();

    // Create task for others if coordination is enabled
    if (options?.requiredCapabilities && this.config.coordination?.enabled) {
      const taskId = await this.createTask(task, options.requiredCapabilities);

      // In a real implementation, we would wait for others to complete
      // For now, just track the task creation
      if (taskId) {
        await this.remember(`Created collaborative task ${taskId} for ${task}`, {
          importance: 0.6,
          tags: ['collaboration', 'task'],
        });
      }
    }

    // Optional debate
    let debateResult: DebateResult | undefined;
    if (options?.debate && options?.proposition && this.config.argumentation?.enabled) {
      const debateId = await this.startDebate(options.proposition);
      if (debateId) {
        debateResult = await this.getDebateResult(debateId);
      }
    }

    return {
      myResult,
      collaborativeResults,
      debateResult,
    };
  }

  // ==========================================================================
  // Getters
  // ==========================================================================

  /** Get agent ID */
  getId(): AgentId {
    return this.id;
  }

  /** Get agent name */
  getName(): string {
    return this.name;
  }

  /** Get agent capabilities */
  getCapabilities(): Capability[] {
    return this.capabilities;
  }

  /** Get agent config */
  getConfig(): AgentConfig {
    return this.config;
  }

  /** Check if agent is registered with coordination */
  isRegistered(): boolean {
    return this.registered;
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a new agent wrapper
 */
export function createAgent(
  id: AgentId,
  name: string,
  capabilities: Capability[],
  config?: Partial<AgentConfig>
): AgentWrapper {
  return new AgentWrapper(id, name, capabilities, config);
}

/**
 * Create agents from configuration
 */
export function createAgentsFromConfig(configs: AgentConfig[]): AgentWrapper[] {
  return configs.map(config =>
    new AgentWrapper(config.id, config.name, config.capabilities, config)
  );
}
