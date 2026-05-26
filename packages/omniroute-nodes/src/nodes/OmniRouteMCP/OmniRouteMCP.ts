import { StructuredTool } from '@langchain/core/tools'
import { ICommonObject, INode, INodeData, INodeParams } from '../../Interface'
import { z } from 'zod'
import { getBaseClasses } from '../../utils/flowise'
import {
  createOmniRouteClient,
  normalizeOmniRouteError,
  resolveOmniRouteApiKey,
  stringInput,
  numberInput
} from '../../utils/http'

interface McpToolDefinition {
  name: string
  description?: string
  inputSchema?: Record<string, unknown>
}

class OmniRouteMCPTool extends StructuredTool {
  name: string
  description: string
  schema = z.object({}).catchall(z.any())

  private readonly baseUrl: string
  private readonly apiKey: string
  private readonly timeoutMs: number
  private readonly toolName: string

  constructor(fields: { tool: McpToolDefinition; baseUrl: string; apiKey: string; timeoutMs: number }) {
    super({})
    this.name = sanitizeToolName(fields.tool.name)
    this.toolName = fields.tool.name
    this.description = fields.tool.description || `OmniRoute MCP tool: ${fields.tool.name}`
    this.baseUrl = fields.baseUrl
    this.apiKey = fields.apiKey
    this.timeoutMs = fields.timeoutMs
  }

  protected async _call(input: Record<string, unknown>): Promise<string> {
    const client = createOmniRouteClient({
      apiKey: this.apiKey,
      baseUrl: this.baseUrl,
      timeoutMs: this.timeoutMs
    })

    try {
      const response = await client.post('/mcp', {
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'tools/call',
        params: {
          name: this.toolName,
          arguments: input
        }
      })
      return normalizeMcpToolResult(response.data)
    } catch (error) {
      throw normalizeOmniRouteError(error, `MCP tool "${this.toolName}"`)
    }
  }
}

class OmniRouteMCP_Tools implements INode {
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
    this.label = 'OmniRoute MCP'
    this.name = 'omniRouteMCP'
    this.version = 1.0
    this.type = 'OmniRouteMCP'
    this.icon = 'omniroute.png'
    this.category = 'Tools'
    this.description = 'Discovers and loads tools from the OmniRoute MCP server dynamically.'
    this.baseClasses = [this.type, 'Tool', ...getBaseClasses(StructuredTool)]
    this.credential = {
      label: 'Connect Credential',
      name: 'credential',
      type: 'credential',
      credentialNames: ['omniRouteApi'],
      optional: true
    }
    this.inputs = [
      {
        label: 'Base URL',
        name: 'baseUrl',
        type: 'string',
        default: process.env.OMNIROUTE_BASE_URL ?? 'http://localhost:20128/v1',
        optional: true
      },
      {
        label: 'Tool Name Filter',
        name: 'toolNameFilter',
        type: 'string',
        optional: true,
        placeholder: 'browser,github,filesystem'
      },
      {
        label: 'Max Tools',
        name: 'maxTools',
        type: 'number',
        default: 50,
        optional: true,
        additionalParams: true
      },
      {
        label: 'Timeout MS',
        name: 'timeoutMs',
        type: 'number',
        default: 120000,
        optional: true,
        additionalParams: true
      }
    ]
  }

  async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<OmniRouteMCPTool[]> {
    const apiKey = await resolveOmniRouteApiKey(nodeData, options)
    const baseUrl = stringInput(nodeData.inputs?.baseUrl, process.env.OMNIROUTE_BASE_URL ?? 'http://localhost:20128/v1')
    const timeoutMs = numberInput(nodeData.inputs?.timeoutMs, 120000)
    const maxTools = numberInput(nodeData.inputs?.maxTools, 50)
    const client = createOmniRouteClient({ apiKey, baseUrl, timeoutMs })

    try {
      const tools = await discoverMcpTools(client)
      const filter = stringInput(nodeData.inputs?.toolNameFilter, '')
        .split(',')
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)

      return tools
        .filter((tool) => filter.length === 0 || filter.some((item) => tool.name.toLowerCase().includes(item)))
        .slice(0, maxTools)
        .map((tool) => new OmniRouteMCPTool({ tool, baseUrl, apiKey, timeoutMs }))
    } catch (error) {
      throw normalizeOmniRouteError(error, 'MCP discovery')
    }
  }
}

async function discoverMcpTools(client: ReturnType<typeof createOmniRouteClient>): Promise<McpToolDefinition[]> {
  try {
    const response = await client.post('/mcp', {
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/list',
      params: {}
    })
    return normalizeMcpToolsResponse(response.data)
  } catch {
    const response = await client.get('/mcp/tools')
    return normalizeMcpToolsResponse(response.data)
  }
}

function normalizeMcpToolsResponse(value: unknown): McpToolDefinition[] {
  const record = value as Record<string, unknown>
  const tools = record?.result && typeof record.result === 'object' ? (record.result as Record<string, unknown>).tools : record?.tools
  if (!Array.isArray(tools)) return []

  return tools
    .map((tool) => {
      const item = tool as Record<string, unknown>
      return {
        name: String(item.name ?? ''),
        description: typeof item.description === 'string' ? item.description : undefined,
        inputSchema: typeof item.inputSchema === 'object' && item.inputSchema ? (item.inputSchema as Record<string, unknown>) : undefined
      }
    })
    .filter((tool) => tool.name)
}

function normalizeMcpToolResult(value: unknown): string {
  const record = value as Record<string, unknown>
  if (record?.error) return JSON.stringify(record.error)
  const result = record?.result ?? record
  if (typeof result === 'string') return result
  return JSON.stringify(result)
}

function sanitizeToolName(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64)
}

module.exports = { nodeClass: OmniRouteMCP_Tools }
