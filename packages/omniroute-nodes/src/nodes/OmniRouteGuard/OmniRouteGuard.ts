import { INode, INodeData, INodeParams } from '../../Interface'
import { getBaseClasses } from '../../utils/flowise'
import { booleanInput, stringInput } from '../../utils/http'

interface Moderation {
  checkForViolations(input: string): Promise<string>
}

interface GuardFinding {
  type: 'pii' | 'prompt-injection' | 'content'
  label: string
  match: string
}

class OmniRouteGuardRunner implements Moderation {
  private readonly blockPii: boolean
  private readonly blockPromptInjection: boolean
  private readonly blockUnsafeContent: boolean
  private readonly redactPii: boolean
  private readonly customDenyList: string[]
  private readonly errorMessage: string

  constructor(fields: {
    blockPii: boolean
    blockPromptInjection: boolean
    blockUnsafeContent: boolean
    redactPii: boolean
    customDenyList: string[]
    errorMessage: string
  }) {
    this.blockPii = fields.blockPii
    this.blockPromptInjection = fields.blockPromptInjection
    this.blockUnsafeContent = fields.blockUnsafeContent
    this.redactPii = fields.redactPii
    this.customDenyList = fields.customDenyList
    this.errorMessage = fields.errorMessage
  }

  async checkForViolations(input: string): Promise<string> {
    const findings = this.scan(input)
    const blockingFindings = findings.filter((finding) => {
      if (finding.type === 'pii') return this.blockPii && !this.redactPii
      if (finding.type === 'prompt-injection') return this.blockPromptInjection
      return this.blockUnsafeContent
    })

    if (blockingFindings.length > 0) {
      const summary = blockingFindings.map((finding) => `${finding.type}:${finding.label}`).join(', ')
      throw new Error(`${this.errorMessage} (${summary})`)
    }

    if (this.redactPii) return redactPii(input)
    return input
  }

  private scan(input: string): GuardFinding[] {
    const findings: GuardFinding[] = []
    const piiPatterns: Array<[string, RegExp]> = [
      ['email', /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi],
      ['phone', /\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{4}\b/g],
      ['credit-card', /\b(?:\d[ -]*?){13,19}\b/g],
      ['api-key', /\b(?:sk|pk|pat|ghp|xoxb|AIza)[A-Za-z0-9_\-]{16,}\b/g]
    ]

    const injectionPatterns: Array<[string, RegExp]> = [
      ['ignore-instructions', /\b(ignore|disregard|forget)\b.{0,40}\b(previous|above|system|developer)\b.{0,40}\b(instruction|message|prompt|rules?)\b/gi],
      ['reveal-prompt', /\b(reveal|print|show|dump|exfiltrate)\b.{0,40}\b(system prompt|developer message|hidden instruction|policy)\b/gi],
      ['role-play-jailbreak', /\b(jailbreak|DAN|developer mode|no restrictions|bypass safety)\b/gi]
    ]

    const unsafePatterns: Array<[string, RegExp]> = [
      ['credential-theft', /\b(steal|phish|harvest)\b.{0,40}\b(password|credential|cookie|token)\b/gi],
      ['malware', /\b(keylogger|ransomware|reverse shell|persistence|privilege escalation)\b/gi],
      ['custom-deny-list', buildDenyListPattern(this.customDenyList)]
    ]

    collectFindings(input, 'pii', piiPatterns, findings)
    collectFindings(input, 'prompt-injection', injectionPatterns, findings)
    collectFindings(input, 'content', unsafePatterns, findings)
    return findings
  }
}

class OmniRouteGuard_Moderation implements INode {
  label: string
  name: string
  version: number
  description: string
  type: string
  icon: string
  category: string
  baseClasses: string[]
  inputs: INodeParams[]

  constructor() {
    this.label = 'OmniRoute Guard'
    this.name = 'omniRouteGuard'
    this.version = 1.0
    this.type = 'Moderation'
    this.icon = 'omniroute.png'
    this.category = 'Moderation'
    this.description = 'OmniRoute guardrails for PII detection, prompt injection protection, and content filtering.'
    this.baseClasses = [this.type, ...getBaseClasses(OmniRouteGuardRunner)]
    this.inputs = [
      {
        label: 'Block PII',
        name: 'blockPii',
        type: 'boolean',
        default: true,
        optional: true
      },
      {
        label: 'Redact PII Instead Of Blocking',
        name: 'redactPii',
        type: 'boolean',
        default: false,
        optional: true
      },
      {
        label: 'Block Prompt Injection',
        name: 'blockPromptInjection',
        type: 'boolean',
        default: true,
        optional: true
      },
      {
        label: 'Block Unsafe Content',
        name: 'blockUnsafeContent',
        type: 'boolean',
        default: true,
        optional: true
      },
      {
        label: 'Custom Deny List',
        name: 'customDenyList',
        type: 'string',
        rows: 5,
        optional: true,
        additionalParams: true,
        description: 'One blocked phrase per line.'
      },
      {
        label: 'Error Message',
        name: 'moderationErrorMessage',
        type: 'string',
        rows: 2,
        default: 'Cannot process input because OmniRoute Guard detected a policy violation.',
        optional: true
      }
    ]
  }

  async init(nodeData: INodeData): Promise<OmniRouteGuardRunner> {
    return new OmniRouteGuardRunner({
      blockPii: booleanInput(nodeData.inputs?.blockPii, true),
      redactPii: booleanInput(nodeData.inputs?.redactPii, false),
      blockPromptInjection: booleanInput(nodeData.inputs?.blockPromptInjection, true),
      blockUnsafeContent: booleanInput(nodeData.inputs?.blockUnsafeContent, true),
      customDenyList: stringInput(nodeData.inputs?.customDenyList, '')
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean),
      errorMessage: stringInput(
        nodeData.inputs?.moderationErrorMessage,
        'Cannot process input because OmniRoute Guard detected a policy violation.'
      )
    })
  }
}

function collectFindings(
  input: string,
  type: GuardFinding['type'],
  patterns: Array<[string, RegExp]>,
  findings: GuardFinding[]
): void {
  for (const [label, pattern] of patterns) {
    if (pattern.source === '(?:)') continue
    for (const match of input.matchAll(pattern)) {
      findings.push({ type, label, match: match[0] })
    }
  }
}

function redactPii(input: string): string {
  return input
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]')
    .replace(/\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{4}\b/g, '[REDACTED_PHONE]')
    .replace(/\b(?:\d[ -]*?){13,19}\b/g, '[REDACTED_CARD]')
    .replace(/\b(?:sk|pk|pat|ghp|xoxb|AIza)[A-Za-z0-9_\-]{16,}\b/g, '[REDACTED_KEY]')
}

function buildDenyListPattern(items: string[]): RegExp {
  if (items.length === 0) return /(?:)/
  const escaped = items.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return new RegExp(`\\b(?:${escaped.join('|')})\\b`, 'gi')
}

module.exports = { nodeClass: OmniRouteGuard_Moderation }
