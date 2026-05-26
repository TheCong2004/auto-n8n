export type RoutingStrategy = 'priority' | 'round-robin' | 'cost-optimized' | 'auto' | 'combo'
export type CircuitState = 'closed' | 'open' | 'half-open'
export type CompressionMode = 'off' | 'rtk' | 'caveman' | 'rtk+caveman'

export interface ModelCandidate {
  model: string
  provider?: string
  weight?: number
  priority?: number
  inputCostPer1M?: number
  outputCostPer1M?: number
  avgLatencyMs?: number
  contextWindow?: number
  capabilities?: string[]
  healthy?: boolean
}

export interface RoutingRequest {
  requestedModel: string
  strategy: RoutingStrategy
  candidates?: ModelCandidate[]
  prompt?: string
  estimatedInputTokens?: number
  estimatedOutputTokens?: number
  requiredCapabilities?: string[]
  nodeId?: string
}

export interface RouteDecision {
  model: string
  candidate: ModelCandidate
  fallbackModels: string[]
  strategy: RoutingStrategy
  reason: string
}

export interface CircuitBreakerOptions {
  failureThreshold: number
  resetTimeoutMs: number
  halfOpenMaxCalls: number
}

export interface CircuitSnapshot {
  state: CircuitState
  failures: number
  openedAt?: number
  halfOpenCalls: number
}

export interface CompressionResult {
  mode: CompressionMode
  original: string
  compressed: string
  originalTokens: number
  compressedTokens: number
  ratio: number
}

interface MutableCircuitSnapshot extends CircuitSnapshot {
  lastFailureAt?: number
}

const DEFAULT_CIRCUIT_OPTIONS: CircuitBreakerOptions = {
  failureThreshold: 3,
  resetTimeoutMs: 30_000,
  halfOpenMaxCalls: 1
}

const roundRobinCounters = new Map<string, number>()
const circuits = new Map<string, MutableCircuitSnapshot>()

const defaultCandidates: ModelCandidate[] = [
  {
    model: 'gpt-4o',
    provider: 'openai',
    priority: 10,
    inputCostPer1M: 2.5,
    outputCostPer1M: 10,
    avgLatencyMs: 1300,
    contextWindow: 128_000,
    capabilities: ['general', 'vision', 'tool-use', 'coding']
  },
  {
    model: 'gpt-4o-mini',
    provider: 'openai',
    priority: 30,
    inputCostPer1M: 0.15,
    outputCostPer1M: 0.6,
    avgLatencyMs: 650,
    contextWindow: 128_000,
    capabilities: ['general', 'tool-use', 'fast']
  },
  {
    model: 'claude-3-5-sonnet',
    provider: 'anthropic',
    priority: 20,
    inputCostPer1M: 3,
    outputCostPer1M: 15,
    avgLatencyMs: 1500,
    contextWindow: 200_000,
    capabilities: ['general', 'coding', 'long-context', 'tool-use']
  },
  {
    model: 'gemini-1.5-pro',
    provider: 'google',
    priority: 40,
    inputCostPer1M: 1.25,
    outputCostPer1M: 5,
    avgLatencyMs: 1600,
    contextWindow: 1_000_000,
    capabilities: ['general', 'long-context', 'vision']
  }
]

export class OmniRouteRoutingEngine {
  private readonly circuitOptions: CircuitBreakerOptions

  constructor(circuitOptions: Partial<CircuitBreakerOptions> = {}) {
    this.circuitOptions = { ...DEFAULT_CIRCUIT_OPTIONS, ...circuitOptions }
  }

  selectRoute(request: RoutingRequest): RouteDecision {
    const candidates = this.normalizeCandidates(request.candidates, request.requestedModel)
      .filter((candidate) => this.hasCapabilities(candidate, request.requiredCapabilities))
      .filter((candidate) => this.isCandidateAvailable(candidate.model))

    if (candidates.length === 0) {
      throw new Error(`No healthy OmniRoute model candidates available for "${request.requestedModel}"`)
    }

    const selected = this.selectCandidate(candidates, request)
    const fallbackModels = candidates.map((candidate) => candidate.model).filter((model) => model !== selected.model)

    return {
      model: selected.model,
      candidate: selected,
      fallbackModels,
      strategy: request.strategy,
      reason: this.buildReason(selected, request)
    }
  }

  recordSuccess(model: string): void {
    circuits.set(model, {
      state: 'closed',
      failures: 0,
      halfOpenCalls: 0
    })
  }

  recordFailure(model: string): void {
    const now = Date.now()
    const current = this.getCircuit(model)
    const failures = current.failures + 1
    circuits.set(model, {
      state: failures >= this.circuitOptions.failureThreshold ? 'open' : current.state,
      failures,
      openedAt: failures >= this.circuitOptions.failureThreshold ? now : current.openedAt,
      halfOpenCalls: 0,
      lastFailureAt: now
    })
  }

  getCircuitSnapshot(model: string): CircuitSnapshot {
    const snapshot = this.getCircuit(model)
    return {
      state: this.getEffectiveState(snapshot),
      failures: snapshot.failures,
      openedAt: snapshot.openedAt,
      halfOpenCalls: snapshot.halfOpenCalls
    }
  }

  compressPrompt(input: string, mode: CompressionMode): CompressionResult {
    const originalTokens = estimateTokens(input)
    const compressed = mode === 'off' ? input : this.applyCompression(input, mode)
    const compressedTokens = estimateTokens(compressed)

    return {
      mode,
      original: input,
      compressed,
      originalTokens,
      compressedTokens,
      ratio: originalTokens === 0 ? 1 : compressedTokens / originalTokens
    }
  }

  parseCandidates(raw: unknown): ModelCandidate[] {
    if (!raw) return []
    if (Array.isArray(raw)) return raw.flatMap((entry) => this.parseCandidateEntry(entry))
    if (typeof raw === 'string') {
      const trimmed = raw.trim()
      if (!trimmed) return []
      if (trimmed.startsWith('[')) {
        const parsed = JSON.parse(trimmed) as unknown
        return this.parseCandidates(parsed)
      }
      return trimmed.split(',').flatMap((entry) => this.parseCandidateEntry(entry))
    }
    return this.parseCandidateEntry(raw)
  }

  private normalizeCandidates(candidates: ModelCandidate[] | undefined, requestedModel: string): ModelCandidate[] {
    if (requestedModel && !requestedModel.startsWith('auto') && requestedModel !== 'combo') {
      return [{ model: requestedModel, priority: 0 }, ...this.parseCandidates(candidates)]
    }

    const configured = this.parseCandidates(candidates)
    const pool = configured.length > 0 ? configured : defaultCandidates

    if (requestedModel === 'auto/coding') {
      return pool.filter((candidate) => candidate.capabilities?.includes('coding') ?? /code|coder|sonnet|gpt-4/i.test(candidate.model))
    }

    return pool
  }

  private parseCandidateEntry(entry: unknown): ModelCandidate[] {
    if (typeof entry === 'string') {
      const model = entry.trim()
      return model ? [{ model, weight: 1 }] : []
    }

    if (!entry || typeof entry !== 'object') return []
    const record = entry as Record<string, unknown>
    const model = stringValue(record.model ?? record.name ?? record.target)
    if (!model) return []

    return [
      {
        model,
        provider: stringValue(record.provider),
        weight: numberValue(record.weight, 1),
        priority: numberValue(record.priority, 100),
        inputCostPer1M: numberValue(record.inputCostPer1M ?? record.input_cost_per_1m, undefined),
        outputCostPer1M: numberValue(record.outputCostPer1M ?? record.output_cost_per_1m, undefined),
        avgLatencyMs: numberValue(record.avgLatencyMs ?? record.latency_ms, undefined),
        contextWindow: numberValue(record.contextWindow ?? record.context_window, undefined),
        capabilities: Array.isArray(record.capabilities) ? record.capabilities.map(String) : undefined,
        healthy: typeof record.healthy === 'boolean' ? record.healthy : true
      }
    ]
  }

  private selectCandidate(candidates: ModelCandidate[], request: RoutingRequest): ModelCandidate {
    switch (request.strategy) {
      case 'round-robin':
        return this.selectRoundRobin(candidates, request.nodeId ?? request.requestedModel)
      case 'cost-optimized':
        return this.selectCostOptimized(candidates, request)
      case 'auto':
        return this.selectAuto(candidates, request)
      case 'combo':
        return this.selectWeighted(candidates)
      case 'priority':
      default:
        return [...candidates].sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100))[0] ?? candidates[0]!
    }
  }

  private selectRoundRobin(candidates: ModelCandidate[], key: string): ModelCandidate {
    const current = roundRobinCounters.get(key) ?? 0
    const selected = candidates[current % candidates.length]!
    roundRobinCounters.set(key, current + 1)
    return selected
  }

  private selectCostOptimized(candidates: ModelCandidate[], request: RoutingRequest): ModelCandidate {
    const inputTokens = request.estimatedInputTokens ?? estimateTokens(request.prompt ?? '')
    const outputTokens = request.estimatedOutputTokens ?? 1000

    return [...candidates].sort((a, b) => {
      const aCost = estimateCost(a, inputTokens, outputTokens)
      const bCost = estimateCost(b, inputTokens, outputTokens)
      return aCost - bCost || (a.avgLatencyMs ?? 0) - (b.avgLatencyMs ?? 0)
    })[0] ?? candidates[0]!
  }

  private selectAuto(candidates: ModelCandidate[], request: RoutingRequest): ModelCandidate {
    const prompt = request.prompt ?? ''
    const needsCoding = /```|typescript|javascript|python|bug|stack trace|refactor|api|schema/i.test(prompt)
    const needsLongContext = estimateTokens(prompt) > 12_000
    const scored = candidates.map((candidate) => ({
      candidate,
      score:
        (candidate.priority ? 100 - candidate.priority : 0) +
        (needsCoding && candidate.capabilities?.includes('coding') ? 35 : 0) +
        (needsLongContext && (candidate.contextWindow ?? 0) > 150_000 ? 35 : 0) +
        (candidate.capabilities?.includes('fast') ? 10 : 0) -
        estimateCost(candidate, request.estimatedInputTokens ?? estimateTokens(prompt), request.estimatedOutputTokens ?? 1000) * 5
    }))

    return scored.sort((a, b) => b.score - a.score)[0]?.candidate ?? candidates[0]!
  }

  private selectWeighted(candidates: ModelCandidate[]): ModelCandidate {
    const total = candidates.reduce((sum, candidate) => sum + Math.max(candidate.weight ?? 1, 0), 0)
    if (total <= 0) return candidates[0]!

    let cursor = Math.random() * total
    for (const candidate of candidates) {
      cursor -= Math.max(candidate.weight ?? 1, 0)
      if (cursor <= 0) return candidate
    }

    return candidates[candidates.length - 1]!
  }

  private isCandidateAvailable(model: string): boolean {
    const snapshot = this.getCircuit(model)
    const effectiveState = this.getEffectiveState(snapshot)
    if (effectiveState === 'closed') return true
    if (effectiveState === 'open') return false

    if (snapshot.halfOpenCalls >= this.circuitOptions.halfOpenMaxCalls) return false
    snapshot.halfOpenCalls += 1
    circuits.set(model, snapshot)
    return true
  }

  private getEffectiveState(snapshot: MutableCircuitSnapshot): CircuitState {
    if (snapshot.state !== 'open') return snapshot.state
    const openedAt = snapshot.openedAt ?? 0
    return Date.now() - openedAt >= this.circuitOptions.resetTimeoutMs ? 'half-open' : 'open'
  }

  private getCircuit(model: string): MutableCircuitSnapshot {
    return circuits.get(model) ?? { state: 'closed', failures: 0, halfOpenCalls: 0 }
  }

  private hasCapabilities(candidate: ModelCandidate, requiredCapabilities?: string[]): boolean {
    if (candidate.healthy === false) return false
    if (!requiredCapabilities?.length) return true
    const capabilities = new Set(candidate.capabilities ?? [])
    return requiredCapabilities.every((capability) => capabilities.has(capability))
  }

  private buildReason(candidate: ModelCandidate, request: RoutingRequest): string {
    if (request.requestedModel && !request.requestedModel.startsWith('auto') && request.requestedModel !== 'combo') {
      return `Explicit model "${candidate.model}" requested`
    }
    return `Selected "${candidate.model}" using ${request.strategy} strategy`
  }

  private applyCompression(input: string, mode: CompressionMode): string {
    const rtk = (value: string) =>
      value
        .replace(/\b(please|kindly|basically|actually|really|very|just)\b/gi, '')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim()

    const caveman = (value: string) =>
      value
        .split('\n')
        .map((line) => line.replace(/\b(I need you to|Can you|Could you|Would you|You should)\b/gi, '').trim())
        .filter(Boolean)
        .join('\n')

    if (mode === 'rtk') return rtk(input)
    if (mode === 'caveman') return caveman(input)
    return caveman(rtk(input))
  }
}

export function estimateTokens(value: string): number {
  if (!value) return 0
  return Math.max(1, Math.ceil(value.length / 4))
}

function estimateCost(candidate: ModelCandidate, inputTokens: number, outputTokens: number): number {
  const inputCost = candidate.inputCostPer1M ?? 1
  const outputCost = candidate.outputCostPer1M ?? inputCost * 3
  return (inputTokens / 1_000_000) * inputCost + (outputTokens / 1_000_000) * outputCost
}

function stringValue(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function numberValue(value: unknown, fallback: number): number
function numberValue(value: unknown, fallback: undefined): number | undefined
function numberValue(value: unknown, fallback: number | undefined): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}
