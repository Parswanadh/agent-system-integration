/**
 * Shared types across all agent system components
 */

// ============================================================================
// Core Agent Types
// ============================================================================

/**
 * Unique identifier for an agent
 */
export type AgentId = string;

/**
 * Agent capability - a skill or service the agent provides
 */
export type Capability = string;

/**
 * Agent status in the system
 */
export enum AgentStatus {
  /** Agent is active and processing */
  ACTIVE = 'active',
  /** Agent is idle and available for work */
  IDLE = 'idle',
  /** Agent is offline or unavailable */
  OFFLINE = 'offline',
  /** Agent encountered an error */
  ERROR = 'error',
}

/**
 * Message priority levels
 */
export enum MessagePriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

/**
 * Task priority levels
 */
export enum TaskPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  CRITICAL = 'critical',
}

// ============================================================================
// Memory Layer Types (from Memory MCP)
// ============================================================================

/**
 * Memory layers for hierarchical storage
 */
export enum MemoryLayer {
  /** Working memory - minutes TTL */
  WORKING = 'working',
  /** Short-term memory - days/weeks TTL */
  SHORT_TERM = 'short-term',
  /** Long-term memory - months TTL */
  LONG_TERM = 'long-term',
}

/**
 * Memory source types
 */
export enum MemorySource {
  USER = 'user',
  AGENT = 'agent',
  SYSTEM = 'system',
}

/**
 * Memory metadata
 */
export interface MemoryMetadata {
  /** Timestamp when memory was created */
  timestamp: number;
  /** Importance score (0-1) */
  importance: number;
  /** Memory layer */
  layer: MemoryLayer;
  /** Source of the memory */
  source: MemorySource;
  /** Category tags */
  tags: string[];
  /** Number of times accessed */
  accessCount: number;
  /** Last access timestamp */
  lastAccessed: number;
  /** Additional metadata */
  [key: string]: unknown;
}

/**
 * A memory record
 */
export interface Memory {
  /** Unique identifier */
  id: string;
  /** Memory content */
  content: string;
  /** Embedding vector */
  embedding?: number[];
  /** Metadata */
  metadata: MemoryMetadata;
}

/**
 * Options for storing memories
 */
export interface MemoryStoreOptions {
  /** Importance score (0-1) */
  importance?: number;
  /** Category tags */
  tags?: string[];
  /** Memory source */
  source?: MemorySource;
  /** Explicit layer assignment */
  layer?: MemoryLayer;
}

/**
 * Options for searching memories
 */
export interface MemorySearchOptions {
  /** Maximum results */
  limit?: number;
  /** Filter by layers */
  layerFilter?: MemoryLayer[];
  /** Minimum relevance threshold (0-1) */
  minRelevance?: number;
  /** Filter by tags */
  tags?: string[];
}

// ============================================================================
// Coordination Types (from Coordination MCP)
// ============================================================================

/**
 * Agent registration information
 */
export interface AgentRegistration {
  /** Unique agent identifier */
  agentId: AgentId;
  /** Agent capabilities */
  capabilities: Capability[];
  /** Additional metadata */
  metadata?: AgentMetadata;
  /** Current status */
  status?: AgentStatus;
  /** Last heartbeat timestamp */
  lastHeartbeat?: number;
}

/**
 * Additional agent metadata
 */
export interface AgentMetadata {
  /** Agent role (e.g., "researcher", "coder") */
  role?: string;
  /** Model used by the agent */
  model?: string;
  /** Agent specialization */
  specialization?: string;
  /** Agent version */
  version?: string;
  /** Additional properties */
  [key: string]: unknown;
}

/**
 * Message between agents
 */
export interface AgentMessage {
  /** Unique message identifier */
  id: string;
  /** Sender agent ID */
  from: AgentId;
  /** Recipient agent ID (direct message) */
  to?: AgentId;
  /** Recipient IDs (broadcast) */
  recipientIds?: AgentId[];
  /** Topic (pub/sub) */
  topic?: string;
  /** Message content */
  message: unknown;
  /** Message priority */
  priority: MessagePriority;
  /** Conversation ID for threading */
  conversationId?: string;
  /** Message ID this replies to */
  replyTo?: string;
  /** Timestamp */
  timestamp: number;
  /** Delivery status */
  delivered?: boolean;
  /** Read status */
  read?: boolean;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Task in the coordination system
 */
export interface CoordinatedTask {
  /** Unique task identifier */
  id: string;
  /** Task description */
  task: string;
  /** Required capabilities */
  requiredCapabilities: Capability[];
  /** Assigned agent */
  assignedTo?: AgentId;
  /** Task status */
  status: TaskStatus;
  /** Task priority */
  priority: TaskPriority;
  /** Creation timestamp */
  createdAt: number;
  /** Completion timestamp */
  completedAt?: number;
  /** Task result */
  result?: unknown;
  /** Error message if failed */
  error?: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Task status
 */
export enum TaskStatus {
  PENDING = 'pending',
  CLAIMED = 'claimed',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

/**
 * Voting proposal
 */
export interface VotingProposal {
  /** Unique vote identifier */
  voteId: string;
  /** Proposal description */
  proposal: string;
  /** Voting options */
  options: string[];
  /** Participant agent IDs */
  participants: AgentId[];
  /** Creator agent ID */
  createdBy: AgentId;
  /** Consensus threshold */
  threshold: ConsensusThreshold;
  /** Current votes */
  votes: Map<AgentId, string>;
  /** Vote status */
  status: VoteStatus;
  /** Creation timestamp */
  createdAt: number;
  /** Completion timestamp */
  completedAt?: number;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Consensus threshold types
 */
export enum ConsensusThreshold {
  MAJORITY = 'majority',
  UNANIMOUS = 'unanimous',
  SUPERMAJORITY = 'supermajority',
  PLURALITY = 'plurality',
}

/**
 * Vote status
 */
export enum VoteStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

/**
 * Consensus result
 */
export interface ConsensusResult {
  /** Whether consensus was reached */
  consensus: boolean;
  /** Agreement level (0-1) */
  agreement: number;
  /** Winning option */
  winner?: string;
  /** Vote breakdown */
  breakdown: Map<string, number>;
}

// ============================================================================
// SLM Router Types
// ============================================================================

/**
 * Domain types for task classification
 */
export enum DomainType {
  CODE = 'code',
  ANALYSIS = 'analysis',
  CREATIVE = 'creative',
  GENERAL = 'general',
  MULTIMODAL = 'multimodal',
}

/**
 * Model types
 */
export enum ModelType {
  SLM = 'slm',
  FRONTIER = 'frontier',
}

/**
 * SLM endpoint configuration
 */
export interface SLMEndpoint {
  /** Unique endpoint identifier */
  id: string;
  /** Endpoint name */
  name: string;
  /** Model name */
  model: string;
  /** Supported domains */
  domains: DomainType[];
  /** Parameter count (billions) */
  parameters: number;
  /** Provider */
  provider: 'ollama' | 'together' | 'anyscale' | 'local' | 'anthropic' | 'openai' | 'google';
  /** Endpoint URL */
  endpoint: string;
  /** Cost per 1K tokens */
  costPer1KTokens: number;
  /** Average latency (ms) */
  avgLatency: number;
  /** Maximum tokens */
  maxTokens: number;
  /** Capabilities */
  capabilities: string[];
  /** Health status */
  healthStatus: 'healthy' | 'degraded' | 'down';
  /** Current load (0-1) */
  currentLoad: number;
  /** Priority (lower = higher priority) */
  priority: number;
}

/**
 * Complexity analysis result
 */
export interface ComplexityAnalysis {
  /** Complexity score (0-1) */
  score: number;
  /** Uncertainty level (0-1) */
  uncertainty: number;
  /** Domain classification */
  domain: DomainType;
  /** Estimated token count */
  tokenEstimate: number;
  /** Reasoning depth */
  reasoningDepth: 'shallow' | 'medium' | 'deep';
  /** Novelty level */
  novelty: 'routine' | 'familiar' | 'novel';
  /** Risk level */
  riskLevel: 'low' | 'medium' | 'high';
  /** Confidence in analysis (0-1) */
  confidence: number;
}

/**
 * Router request
 */
export interface RouterRequest {
  /** Task description */
  task: string;
  /** Additional context */
  context?: string;
  /** Conversation history */
  history?: ConversationMessage[];
  /** Routing constraints */
  constraints?: RouterConstraints;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Conversation message
 */
export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: number;
}

/**
 * Router constraints
 */
export interface RouterConstraints {
  /** Maximum cost (USD) */
  maxCost?: number;
  /** Maximum latency (ms) */
  maxLatency?: number;
  /** Preferred model */
  preferredModel?: string;
  /** Minimum quality (0-1) */
  minQuality?: number;
  /** Allow fallback */
  allowFallback?: boolean;
  /** Budget constraints */
  budget?: {
    daily?: number;
    current?: number;
  };
}

/**
 * Router response
 */
export interface RouterResponse {
  /** Generated result */
  result: string;
  /** Model used */
  model: ModelInfo;
  /** Routing decision */
  routing: RoutingDecision;
  /** Performance info */
  performance: PerformanceInfo;
}

/**
 * Model information
 */
export interface ModelInfo {
  /** Model identifier */
  id: string;
  /** Model name */
  name: string;
  /** Model type */
  type: ModelType;
  /** Provider */
  provider: string;
  /** Parameter count */
  parameters?: number;
}

/**
 * Routing decision metadata
 */
export interface RoutingDecision {
  /** Reasoning for selection */
  reasoning: string;
  /** Complexity score */
  complexityScore: number;
  /** Alternative models */
  alternatives: ModelInfo[];
  /** Whether fallback was used */
  wasFallback: boolean;
  /** Confidence in decision */
  confidence: number;
}

/**
 * Performance information
 */
export interface PerformanceInfo {
  /** Latency (ms) */
  latency: number;
  /** Token counts */
  tokens: {
    input: number;
    output: number;
    total: number;
  };
  /** Cost (USD) */
  cost: number;
  /** Quality score (0-1) */
  qualityScore?: number;
}

// ============================================================================
// Verification Framework Types
// ============================================================================

/**
 * Verification result
 */
export interface VerificationResult {
  /** Whether verification passed */
  passed: boolean;
  /** Score (0-1, allows partial credit) */
  score: number;
  /** Result details */
  details: string;
  /** Artifacts produced */
  artifacts?: Artifact[];
  /** Timestamp */
  timestamp: number;
  /** Error message if failed */
  error?: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Artifact from verification
 */
export interface Artifact {
  /** Artifact type */
  type: string;
  /** Artifact content */
  content: unknown;
  /** Additional properties */
  [key: string]: unknown;
}

/**
 * Milestone status
 */
export enum MilestoneStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  SKIPPED = 'skipped',
  BLOCKED = 'blocked',
}

/**
 * Milestone in a verification task
 */
export interface Milestone {
  /** Milestone identifier */
  id: string;
  /** Milestone name */
  name: string;
  /** Description */
  description: string;
  /** Verification function */
  verificationFn: (context: VerificationContext) => Promise<VerificationResult>;
  /** Weight for scoring */
  weight: number;
  /** Dependencies */
  dependencies: string[];
  /** Current status */
  status: MilestoneStatus;
  /** Last score (0-1) */
  score: number;
  /** Last result */
  result?: VerificationResult;
  /** Rollback function */
  rollbackFn?: (context: VerificationContext) => Promise<void>;
  /** Timeout (ms) */
  timeout?: number;
  /** Retry configuration */
  retryConfig?: RetryConfig;
  /** Whether skippable */
  skippable?: boolean;
}

/**
 * Verification context
 */
export interface VerificationContext {
  /** Task ID */
  taskId: string;
  /** Milestone ID */
  milestoneId: string;
  /** Data store access */
  data: TaskDataStore;
  /** Checkpoint access */
  checkpoints: CheckpointAccess;
  /** Logger */
  log: (message: string, level?: 'debug' | 'info' | 'warn' | 'error') => void;
  /** Additional context */
  [key: string]: unknown;
}

/**
 * Retry configuration
 */
export interface RetryConfig {
  /** Maximum attempts */
  maxAttempts: number;
  /** Delay between attempts (ms) */
  delay: number;
  /** Backoff multiplier */
  backoffMultiplier: number;
}

/**
 * Task data store interface
 */
export interface TaskDataStore {
  /** Get a value */
  get<T>(key: string): Promise<T | undefined>;
  /** Set a value */
  set<T>(key: string, value: T): Promise<void>;
  /** Delete a value */
  delete(key: string): Promise<void>;
  /** Check if key exists */
  has(key: string): Promise<boolean>;
}

/**
 * Checkpoint access interface
 */
export interface CheckpointAccess {
  /** Create a checkpoint */
  create(data: unknown): Promise<string>;
  /** Get a checkpoint */
  get(checkpointId: string): Promise<unknown>;
  /** List checkpoints */
  list(): Promise<unknown[]>;
  /** Delete a checkpoint */
  delete(checkpointId: string): Promise<void>;
}

/**
 * Verification task configuration
 */
export interface VerificationTaskConfig {
  /** Task name */
  name: string;
  /** Task description */
  description: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/**
 * Verification task
 */
export interface VerificationTask {
  /** Task ID */
  id: string;
  /** Task configuration */
  config: VerificationTaskConfig;
  /** Task milestones */
  milestones: Map<string, Milestone>;
  /** Task status */
  status: TaskStatus;
  /** Creation timestamp */
  createdAt: number;
  /** Start timestamp */
  startedAt?: number;
  /** Completion timestamp */
  completedAt?: number;
}

/**
 * Task execution result
 */
export interface TaskExecutionResult {
  /** Task ID */
  taskId: string;
  /** Cumulative score (0-1) */
  cumulativeScore: number;
  /** Completed milestone count */
  completedMilestones: number;
  /** Total milestone count */
  totalMilestones: number;
  /** Task status */
  status: TaskStatus;
  /** Execution time (ms) */
  duration: number;
  /** Blockers */
  blockers: string[];
  /** Milestone results */
  milestoneResults: Map<string, VerificationResult>;
}

// ============================================================================
// Argumentation Framework Types
// ============================================================================

/**
 * Debate agent roles
 */
export enum DebateRole {
  PROPOSITION = 'proposition',
  AFFIRMATIVE = 'affirmative',
  NEGATIVE = 'negative',
  DEVILS_ADVOCATE = 'devils_advocate',
  STEELMAN = 'steelman',
  EVIDENCE_HUNTER = 'evidence_hunter',
  BAYESIAN_UPDATER = 'bayesian_updater',
  CONSENSUS_DETECTOR = 'consensus_detector',
  SYNTHESIS = 'synthesis',
  META_CRITIC = 'meta_critic',
}

/**
 * Argument stance
 */
export enum ArgumentStance {
  AFFIRM = 'affirm',
  NEGATE = 'negate',
  NEUTRAL = 'neutral',
}

/**
 * Evidence types
 */
export enum EvidenceType {
  FACTUAL = 'factual',
  STATISTICAL = 'statistical',
  EXPERIMENTAL = 'experimental',
  ANECDOTAL = 'anecdotal',
  EXPERT = 'expert',
}

/**
 * Evidence quality
 */
export enum EvidenceQuality {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

/**
 * Argument in a debate
 */
export interface Argument {
  /** Argument ID */
  id: string;
  /** Agent role */
  agentRole: DebateRole;
  /** Argument stance */
  stance: ArgumentStance;
  /** Argument content */
  content: string;
  /** Probability assessment (0-1) */
  probability: number;
  /** Confidence in probability (0-1) */
  confidence: number;
  /** Supporting evidence */
  evidence: Evidence[];
  /** Counterarguments addressed */
  counterarguments: string[];
  /** Timestamp */
  timestamp: number;
  /** Round number */
  round: number;
}

/**
 * Evidence in a debate
 */
export interface Evidence {
  /** Evidence ID */
  id: string;
  /** Evidence type */
  type: EvidenceType;
  /** Evidence quality */
  quality: EvidenceQuality;
  /** Evidence content */
  content: string;
  /** Source */
  source: string;
  /** Timestamp */
  timestamp: number;
}

/**
 * Debate state
 */
export interface DebateState {
  /** Debate ID */
  debateId: string;
  /** Proposition being debated */
  proposition: string;
  /** Current round */
  currentRound: number;
  /** Maximum rounds */
  maxRounds: number;
  /** Debate status */
  status: DebateStatus;
  /** Arguments by round */
  arguments: Argument[];
  /** Probability distribution */
  probability: number;
  /** Consensus metrics */
  consensus: ConsensusMetrics;
  /** Quality metrics */
  quality: QualityMetrics;
  /** Start timestamp */
  startedAt: number;
  /** Metadata */
  metadata: DebateMetadata;
}

/**
 * Debate status
 */
export enum DebateStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  CONCLUDED = 'concluded',
  ABANDONED = 'abandoned',
}

/**
 * Consensus metrics
 */
export interface ConsensusMetrics {
  /** Agreement level (0-1) */
  agreement: number;
  /** Convergence score (0-1) */
  convergence: number;
  /** Whether consensus is reached */
  reached: boolean;
}

/**
 * Quality metrics
 */
export interface QualityMetrics {
  /** Argument quality (0-1) */
  argumentQuality: number;
  /** Evidence quality (0-1) */
  evidenceQuality: number;
  /** Reasoning depth (0-1) */
  reasoningDepth: number;
  /** Overall quality (0-1) */
  overall: number;
}

/**
 * Debate metadata
 */
export interface DebateMetadata {
  /** Creation timestamp */
  createdAt: number;
  /** Creator */
  creator?: string;
  /** Additional properties */
  [key: string]: unknown;
}

/**
 * Debate result
 */
export interface DebateResult {
  /** Debate ID */
  debateId: string;
  /** Proposition */
  proposition: string;
  /** Final truth assessment */
  truth: string;
  /** Confidence (0-1) */
  confidence: number;
  /** Probability (0-1) */
  probability: number;
  /** Argument trace */
  argumentTrace: Argument[];
  /** Evidence summary */
  evidenceSummary: Evidence[];
  /** Quality score (0-1) */
  qualityScore: number;
  /** Consensus score (0-1) */
  consensusScore: number;
  /** Number of rounds */
  rounds: number;
  /** Duration (ms) */
  duration: number;
  /** Conclusion */
  conclusion: string;
  /** Counterpoints identified */
  counterpoints: string[];
  /** Remaining uncertainties */
  remainingUncertainties: string[];
  /** Recommendations */
  recommendations: string[];
  /** Timestamp */
  timestamp: number;
}

/**
 * Debate event
 */
export interface DebateEvent {
  /** Event type */
  type: DebateEventType;
  /** Event data */
  data: unknown;
  /** Timestamp */
  timestamp: number;
}

/**
 * Debate event types
 */
export enum DebateEventType {
  ROUND_START = 'round_start',
  ROUND_END = 'round_end',
  ARGUMENT_ADDED = 'argument_added',
  EVIDENCE_FOUND = 'evidence_found',
  PROBABILITY_UPDATED = 'probability_updated',
  CONSENSUS_REACHED = 'consensus_reached',
  DEBATE_ENDED = 'debate_ended',
}

// ============================================================================
// Integration Types
// ============================================================================

/**
 * Agent configuration for the integration layer
 */
export interface AgentConfig {
  /** Agent ID */
  id: AgentId;
  /** Agent name */
  name: string;
  /** Agent capabilities */
  capabilities: Capability[];
  /** Agent metadata */
  metadata?: AgentMetadata;
  /** Memory configuration */
  memory?: MemoryConfig;
  /** Router configuration */
  router?: RouterConfig;
  /** Verification configuration */
  verification?: VerificationConfig;
  /** Argumentation configuration */
  argumentation?: ArgumentationConfig;
  /** Coordination configuration */
  coordination?: CoordinationConfig;
}

/**
 * Memory configuration
 */
export interface MemoryConfig {
  /** Whether to use memory persistence */
  enabled: boolean;
  /** Default layer for storing memories */
  defaultLayer?: MemoryLayer;
  /** Memory retention settings */
  retention?: {
    working?: number;  // TTL in ms
    shortTerm?: number;
    longTerm?: number;
  };
}

/**
 * Router configuration
 */
export interface RouterConfig {
  /** Whether to use SLM router */
  enabled: boolean;
  /** Default constraints */
  defaultConstraints?: RouterConstraints;
  /** Cost budget */
  budget?: number;
  /** Preferred model */
  preferredModel?: string;
}

/**
 * Verification configuration
 */
export interface VerificationConfig {
  /** Whether to enable verification */
  enabled: boolean;
  /** Auto-verify after task completion */
  autoVerify: boolean;
  /** Verification timeout (ms) */
  timeout?: number;
}

/**
 * Argumentation configuration
 */
export interface ArgumentationConfig {
  /** Whether to enable argumentation */
  enabled: boolean;
  /** Maximum rounds for debates */
  maxRounds?: number;
  /** Consensus threshold */
  consensusThreshold?: number;
}

/**
 * Coordination configuration
 */
export interface CoordinationConfig {
  /** Whether to enable coordination */
  enabled: boolean;
  /** Coordination server endpoint */
  endpoint?: string;
  /** Auto-register agent */
  autoRegister: boolean;
  /** Heartbeat interval (ms) */
  heartbeatInterval?: number;
}

/**
 * Integration system configuration
 */
export interface IntegrationConfig {
  /** Agent configurations */
  agents: AgentConfig[];
  /** Global settings */
  settings?: {
    /** Debug mode */
    debug?: boolean;
    /** Log level */
    logLevel?: 'debug' | 'info' | 'warn' | 'error';
    /** Enable monitoring */
    monitoring?: boolean;
  };
}

/**
 * System initialization result
 */
export interface SystemInitResult {
  /** Whether initialization succeeded */
  success: boolean;
  /** Initialized components */
  components: string[];
  /** Initialization errors */
  errors: Array<{ component: string; error: string }>;
  /** Initialization timestamp */
  timestamp: number;
}
