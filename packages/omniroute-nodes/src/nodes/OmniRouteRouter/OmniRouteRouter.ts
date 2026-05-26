import { ICommonObject, INode, INodeData, INodeOutputsValue, INodeParams } from '../../Interface'
import { getBaseClasses } from '../../utils/flowise'
import { ModelCandidate, OmniRouteRoutingEngine, RoutingStrategy } from '../../utils/routingEngine'
import { numberInput, optionalNumberInput, parseJsonLike, stringInput } from '../../utils/http'

interface RouterOutput {
  selectedModel: string
  fallbackModels: string[]
  strategy: RoutingStrategy
  reason: string
  candidate: ModelCandidate
}

class OmniRouteRouter_Utilities implements INode {
  label: string
  name: string
  version: number
  type: string
  icon: string
  category: string
  description: string
  baseClasses: string[]
  inputs: INodeParams[]
  outputs: INodeOutputsValue[]

  constructor() {
    this.label = 'OmniRoute Router'
    this.name = 'omniRouteRouter'
    this.version = 1.0
    this.type = 'OmniRouteRouter'
    this.icon = 'omniroute.png'
    this.category = 'Utilities'
    this.description = 'Selects an OmniRoute model using priority, round-robin, cost-optimized, auto, or combo routing.'
    this.baseClasses = [this.type, ...getBaseClasses(Object)]
    this.inputs = [
      {
        label: 'Requested Model',
        name: 'requestedModel',
        type: 'string',
        default: 'auto',
        placeholder: 'auto, auto/coding, combo, gpt-4o'
      },
      {
        label: 'Routing Strategy',
        name: 'routingStrategy',
        type: 'options',
        options: [
          { label: 'Auto', name: 'auto' },
          { label: 'Priority', name: 'priority' },
          { label: 'Round Robin', name: 'round-robin' },
          { label: 'Cost Optimized', name: 'cost-optimized' },
          { label: 'Combo Weighted', name: 'combo' }
        ],
        default: 'auto'
      },
      {
        label: 'Candidate Models',
        name: 'candidateModels',
        type: 'json',
        rows: 8,
        optional: true,
        acceptVariable: true,
        description: 'JSON array or comma-separated list. Supports priority, weight, cost, latency, contextWindow, capabilities.'
      },
      {
        label: 'Prompt Preview',
        name: 'prompt',
        type: 'string',
        rows: 6,
        optional: true,
        acceptVariable: true,
        description: 'Optional prompt text for auto strategy scoring.'
      },
      {
        label: 'Estimated Input Tokens',
        name: 'estimatedInputTokens',
        type: 'number',
        optional: true,
        additionalParams: true
      },
      {
        label: 'Estimated Output Tokens',
        name: 'estimatedOutputTokens',
        type: 'number',
        optional: true,
        additionalParams: true
      },
      {
        label: 'Required Capabilities',
        name: 'requiredCapabilities',
        type: 'string',
        optional: true,
        additionalParams: true,
        placeholder: 'coding,long-context,tool-use'
      }
    ]
    this.outputs = [
      {
        label: 'Routing Decision',
        name: 'routingDecision',
        baseClasses: [this.type, 'object']
      },
      {
        label: 'Selected Model',
        name: 'selectedModel',
        baseClasses: ['string']
      }
    ]
  }

  async init(nodeData: INodeData, _: string, _options: ICommonObject): Promise<RouterOutput | string> {
    const engine = new OmniRouteRoutingEngine()
    const routingStrategy = routingStrategyInput(nodeData.inputs?.routingStrategy)
    const candidates = engine.parseCandidates(nodeData.inputs?.candidateModels)
    const decision = engine.selectRoute({
      requestedModel: stringInput(nodeData.inputs?.requestedModel, 'auto'),
      strategy: routingStrategy,
      candidates,
      prompt: stringInput(nodeData.inputs?.prompt, ''),
      estimatedInputTokens: optionalNumberInput(nodeData.inputs?.estimatedInputTokens),
      estimatedOutputTokens: numberInput(nodeData.inputs?.estimatedOutputTokens, 1000),
      requiredCapabilities: parseCapabilities(nodeData.inputs?.requiredCapabilities),
      nodeId: nodeData.id
    })

    const output: RouterOutput = {
      selectedModel: decision.model,
      fallbackModels: decision.fallbackModels,
      strategy: decision.strategy,
      reason: decision.reason,
      candidate: decision.candidate
    }

    const selectedOutput = parseJsonLike<Record<string, unknown>>(nodeData.outputs, {})
    return selectedOutput?.selectedModel ? output.selectedModel : output
  }
}

function parseCapabilities(value: unknown): string[] | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function routingStrategyInput(value: unknown): RoutingStrategy {
  const normalized = stringInput(value, 'auto')
  return ['priority', 'round-robin', 'cost-optimized', 'auto', 'combo'].includes(normalized)
    ? (normalized as RoutingStrategy)
    : 'auto'
}

module.exports = { nodeClass: OmniRouteRouter_Utilities }
