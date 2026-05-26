import axios, { AxiosError, AxiosInstance } from 'axios'
import { BaseCache } from '@langchain/core/caches'
import { CallbackManagerForLLMRun } from '@langchain/core/callbacks/manager'
import { BaseChatModel, BaseChatModelCallOptions, BaseChatModelParams } from '@langchain/core/language_models/chat_models'
import { AIMessage, AIMessageChunk, BaseMessage } from '@langchain/core/messages'
import { ChatResult } from '@langchain/core/outputs'
import { ICommonObject, INode, INodeData, INodeParams } from '../../Interface'
import { getBaseClasses, getCredentialData, getCredentialParam } from '../../utils/flowise'
import {
  CompressionMode,
  ModelCandidate,
  OmniRouteRoutingEngine,
  RoutingStrategy
} from '../../utils/routingEngine'

interface OmniRouteLLMCallOptions extends BaseChatModelCallOptions {
  stop?: string[]
}

interface OmniRouteLLMFields extends BaseChatModelParams {
  id: string
  apiKey: string
  baseUrl: string
  modelName: string
  routingStrategy: RoutingStrategy
  candidates: ModelCandidate[]
  temperature?: number
  maxTokens?: number
  topP?: number
  frequencyPenalty?: number
  presencePenalty?: number
  timeoutMs: number
  streaming: boolean
  compressionMode: CompressionMode
  enableFallback: boolean
  circuitFailureThreshold: number
  circuitResetTimeoutMs: number
}

interface OmniRouteChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: unknown
  name?: string
  tool_call_id?: string
}

interface OmniRouteChatCompletionResponse {
  id?: string
  model?: string
  choices?: Array<{
    message?: {
      role?: string
      content?: string | Array<unknown> | null
      tool_calls?: unknown[]
    }
    finish_reason?: string | null
  }>
  usage?: {
    prompt_tokens?: number
    completion_tokens?: number
    total_tokens?: number
  }
}

class OmniRouteChatModel extends BaseChatModel<OmniRouteLLMCallOptions, AIMessageChunk> {
  private readonly client: AxiosInstance
  private readonly routingEngine: OmniRouteRoutingEngine
  private readonly fields: OmniRouteLLMFields

  constructor(fields: OmniRouteLLMFields) {
    super(fields)
    this.fields = fields
    this.routingEngine = new OmniRouteRoutingEngine({
      failureThreshold: fields.circuitFailureThreshold,
      resetTimeoutMs: fields.circuitResetTimeoutMs,
      halfOpenMaxCalls: 1
    })
    this.client = axios.create({
      baseURL: normalizeBaseUrl(fields.baseUrl),
      timeout: fields.timeoutMs,
      headers: {
        Authorization: `Bearer ${fields.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'omniflow-flowise-custom-nodes/0.1.0'
      }
    })
  }

  override _llmType(): string {
    return 'omniroute'
  }

  override async _generate(
    messages: BaseMessage[],
    options: this['ParsedCallOptions'],
    runManager?: CallbackManagerForLLMRun
  ): Promise<ChatResult> {
    const promptText = messages.map((message) => contentToText(message.content)).join('\n')
    const compression = this.routingEngine.compressPrompt(promptText, this.fields.compressionMode)
    const route = this.routingEngine.selectRoute({
      requestedModel: this.fields.modelName,
      strategy: this.fields.routingStrategy,
      candidates: this.fields.candidates,
      prompt: compression.compressed,
      estimatedInputTokens: compression.compressedTokens,
      estimatedOutputTokens: this.fields.maxTokens,
      nodeId: this.fields.id
    })

    const attempts = this.fields.enableFallback ? [route.model, ...route.fallbackModels] : [route.model]
    let lastError: unknown

    for (const model of attempts) {
      try {
        const response = await this.createChatCompletion(model, messages, options)
        this.routingEngine.recordSuccess(model)

        const choice = response.choices?.[0]
        const text = contentToText(choice?.message?.content ?? '')
        await runManager?.handleLLMNewToken(text)

        return {
          generations: [
            {
              text,
              message: new AIMessage({
                content: text,
                additional_kwargs: {
                  tool_calls: choice?.message?.tool_calls as any,
                  omniroute: {
                    selectedModel: model,
                    routeReason: route.reason,
                    compression:
                      this.fields.compressionMode === 'off'
                        ? undefined
                        : {
                            mode: compression.mode,
                            originalTokens: compression.originalTokens,
                            compressedTokens: compression.compressedTokens,
                            ratio: compression.ratio
                          }
                  }
                }
              }),
              generationInfo: {
                finishReason: choice?.finish_reason,
                model: response.model ?? model,
                usage: response.usage
              }
            }
          ],
          llmOutput: {
            id: response.id,
            model: response.model ?? model,
            tokenUsage: response.usage,
            omniroute: {
              strategy: route.strategy,
              selectedModel: model,
              fallbacks: route.fallbackModels
            }
          }
        }
      } catch (error) {
        this.routingEngine.recordFailure(model)
        lastError = error
      }
    }

    throw normalizeError(lastError)
  }

  private async createChatCompletion(
    model: string,
    messages: BaseMessage[],
    options: OmniRouteLLMCallOptions
  ): Promise<OmniRouteChatCompletionResponse> {
    const payload: Record<string, unknown> = {
      model,
      messages: messages.map(toOmniRouteMessage),
      stream: false,
      temperature: this.fields.temperature,
      max_tokens: this.fields.maxTokens,
      top_p: this.fields.topP,
      frequency_penalty: this.fields.frequencyPenalty,
      presence_penalty: this.fields.presencePenalty,
      stop: options.stop
    }

    removeUndefined(payload)
    const response = await this.client.post<OmniRouteChatCompletionResponse>('/chat/completions', payload)
    return response.data
  }
}

class OmniRouteLLM_ChatModels implements INode {
  label: string
  name: string
  version: number
  type: string
  icon: string
  category: string
  description: string
  baseClasses: string[]
  credential: INodeParams
  inputs: INodeParams[]

  constructor() {
    this.label = 'OmniRoute LLM'
    this.name = 'omniRouteLLM'
    this.version = 1.0
    this.type = 'OmniRouteLLM'
    this.icon = 'omniroute.png'
    this.category = 'Chat Models'
    this.description = 'Deep OmniRoute chat model with routing, fallback, circuit breaker, and RTK+Caveman prompt compression.'
    this.baseClasses = [this.type, ...getBaseClasses(OmniRouteChatModel)]
    this.credential = {
      label: 'Connect Credential',
      name: 'credential',
      type: 'credential',
      credentialNames: ['omniRouteApi'],
      optional: true
    }
    this.inputs = [
      {
        label: 'Model Name',
        name: 'modelName',
        type: 'string',
        default: 'auto',
        placeholder: 'auto, auto/coding, claude-3-5-sonnet, gpt-4o'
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
        rows: 6,
        optional: true,
        additionalParams: true,
        description:
          'JSON array or comma-separated models. Example: [{"model":"gpt-4o","priority":10},{"model":"claude-3-5-sonnet","priority":20}]'
      },
      {
        label: 'Base URL',
        name: 'baseUrl',
        type: 'string',
        default: process.env.OMNIROUTE_BASE_URL ?? 'http://localhost:20128/v1',
        optional: true,
        additionalParams: true
      },
      {
        label: 'Temperature',
        name: 'temperature',
        type: 'number',
        step: 0.1,
        default: 0.7,
        optional: true
      },
      {
        label: 'Max Tokens',
        name: 'maxTokens',
        type: 'number',
        step: 1,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Top Probability',
        name: 'topP',
        type: 'number',
        step: 0.1,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Frequency Penalty',
        name: 'frequencyPenalty',
        type: 'number',
        step: 0.1,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Presence Penalty',
        name: 'presencePenalty',
        type: 'number',
        step: 0.1,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Streaming',
        name: 'streaming',
        type: 'boolean',
        default: true,
        optional: true,
        additionalParams: true,
        description: 'Reserved for Flowise streaming flows. The node currently normalizes OmniRoute responses through chat completions.'
      },
      {
        label: 'Compression',
        name: 'compressionMode',
        type: 'options',
        options: [
          { label: 'Off', name: 'off' },
          { label: 'RTK', name: 'rtk' },
          { label: 'Caveman', name: 'caveman' },
          { label: 'RTK + Caveman', name: 'rtk+caveman' }
        ],
        default: 'off',
        additionalParams: true
      },
      {
        label: 'Enable Fallback',
        name: 'enableFallback',
        type: 'boolean',
        default: true,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Circuit Failure Threshold',
        name: 'circuitFailureThreshold',
        type: 'number',
        step: 1,
        default: 3,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Circuit Reset Timeout MS',
        name: 'circuitResetTimeoutMs',
        type: 'number',
        step: 1000,
        default: 30000,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Timeout MS',
        name: 'timeoutMs',
        type: 'number',
        step: 1000,
        default: 120000,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Cache',
        name: 'cache',
        type: 'BaseCache',
        optional: true,
        additionalParams: true
      }
    ]
  }

  async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<OmniRouteChatModel> {
    const inputs = nodeData.inputs ?? {}
    const apiKey = await resolveApiKey(nodeData, options)
    const routingEngine = new OmniRouteRoutingEngine()
    const cache = inputs.cache as BaseCache | undefined

    return new OmniRouteChatModel({
      id: nodeData.id,
      apiKey,
      baseUrl: stringInput(inputs.baseUrl, process.env.OMNIROUTE_BASE_URL ?? 'http://localhost:20128/v1'),
      modelName: stringInput(inputs.modelName, 'auto'),
      routingStrategy: routingStrategyInput(inputs.routingStrategy),
      candidates: routingEngine.parseCandidates(inputs.candidateModels),
      temperature: numberInput(inputs.temperature, 0.7),
      maxTokens: optionalNumberInput(inputs.maxTokens),
      topP: optionalNumberInput(inputs.topP),
      frequencyPenalty: optionalNumberInput(inputs.frequencyPenalty),
      presencePenalty: optionalNumberInput(inputs.presencePenalty),
      timeoutMs: numberInput(inputs.timeoutMs, 120000),
      streaming: booleanInput(inputs.streaming, true),
      compressionMode: compressionInput(inputs.compressionMode),
      enableFallback: booleanInput(inputs.enableFallback, true),
      circuitFailureThreshold: numberInput(inputs.circuitFailureThreshold, 3),
      circuitResetTimeoutMs: numberInput(inputs.circuitResetTimeoutMs, 30000),
      cache
    })
  }
}

async function resolveApiKey(nodeData: INodeData, options: ICommonObject): Promise<string> {
  if (nodeData.inputs?.credentialId) {
    nodeData.credential = nodeData.inputs.credentialId as string
  }

  if (nodeData.credential) {
    const credentialData = await getCredentialData(nodeData.credential, options)
    const credentialValue = getCredentialParam('omniRouteApiKey', credentialData, nodeData)
    if (typeof credentialValue === 'string' && credentialValue) return credentialValue
  }

  const envValue = process.env.OMNIROUTE_API_KEY
  if (envValue) return envValue
  throw new Error('OmniRoute API key is required. Set OMNIROUTE_API_KEY or configure the omniRouteApi credential.')
}

function toOmniRouteMessage(message: BaseMessage): OmniRouteChatMessage {
  const type = message._getType()
  const role: OmniRouteChatMessage['role'] =
    type === 'system' ? 'system' : type === 'ai' ? 'assistant' : type === 'tool' ? 'tool' : 'user'

  return {
    role,
    content: message.content,
    name: stringFromAdditionalKwargs(message.additional_kwargs?.name),
    tool_call_id: stringFromAdditionalKwargs(message.additional_kwargs?.tool_call_id)
  }
}

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '').endsWith('/v1') ? baseUrl.replace(/\/+$/, '') : `${baseUrl.replace(/\/+$/, '')}/v1`
}

function contentToText(content: unknown): string {
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part
        if (part && typeof part === 'object' && 'text' in part) return String((part as { text?: unknown }).text ?? '')
        return ''
      })
      .filter(Boolean)
      .join('\n')
  }
  return content == null ? '' : String(content)
}

function normalizeError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ error?: { message?: string }; message?: string }>
    const status = axiosError.response?.status
    const message = axiosError.response?.data?.error?.message ?? axiosError.response?.data?.message ?? axiosError.message
    return new Error(`OmniRoute request failed${status ? ` (${status})` : ''}: ${message}`)
  }
  return error instanceof Error ? error : new Error(String(error))
}

function removeUndefined(value: Record<string, unknown>): void {
  for (const key of Object.keys(value)) {
    if (value[key] === undefined) delete value[key]
  }
}

function stringInput(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function numberInput(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN
  return Number.isFinite(parsed) ? parsed : fallback
}

function optionalNumberInput(value: unknown): number | undefined {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN
  return Number.isFinite(parsed) ? parsed : undefined
}

function booleanInput(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') return value.toLowerCase() === 'true'
  return fallback
}

function routingStrategyInput(value: unknown): RoutingStrategy {
  const normalized = stringInput(value, 'auto')
  return ['priority', 'round-robin', 'cost-optimized', 'auto', 'combo'].includes(normalized)
    ? (normalized as RoutingStrategy)
    : 'auto'
}

function compressionInput(value: unknown): CompressionMode {
  const normalized = stringInput(value, 'off')
  return ['off', 'rtk', 'caveman', 'rtk+caveman'].includes(normalized) ? (normalized as CompressionMode) : 'off'
}

function stringFromAdditionalKwargs(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined
}

module.exports = { nodeClass: OmniRouteLLM_ChatModels }
