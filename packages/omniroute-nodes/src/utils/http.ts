import axios, { AxiosError, AxiosInstance } from 'axios'
import { ICommonObject, INodeData } from '../Interface'
import { getCredentialData, getCredentialParam } from './flowise'

export interface OmniRouteClientOptions {
  apiKey: string
  baseUrl: string
  timeoutMs?: number
}

export function createOmniRouteClient(options: OmniRouteClientOptions): AxiosInstance {
  return axios.create({
    baseURL: normalizeOmniRouteBaseUrl(options.baseUrl),
    timeout: options.timeoutMs ?? 120_000,
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'omniflow-flowise-custom-nodes/0.1.0'
    }
  })
}

export async function resolveOmniRouteApiKey(nodeData: INodeData, options: ICommonObject): Promise<string> {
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

export function normalizeOmniRouteBaseUrl(baseUrl?: string): string {
  const fallback = process.env.OMNIROUTE_BASE_URL ?? 'http://localhost:20128/v1'
  const normalized = (baseUrl?.trim() || fallback).replace(/\/+$/, '')
  return normalized.endsWith('/v1') ? normalized : `${normalized}/v1`
}

export function normalizeOmniRouteError(error: unknown, action = 'request'): Error {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ error?: { message?: string }; message?: string }>
    const status = axiosError.response?.status
    const message = axiosError.response?.data?.error?.message ?? axiosError.response?.data?.message ?? axiosError.message
    return new Error(`OmniRoute ${action} failed${status ? ` (${status})` : ''}: ${message}`)
  }
  return error instanceof Error ? error : new Error(String(error))
}

export function parseJsonLike<T>(value: unknown, fallback: T): T {
  if (value === undefined || value === null || value === '') return fallback
  if (typeof value === 'object') return value as T
  if (typeof value !== 'string') return fallback
  return JSON.parse(value) as T
}

export function numberInput(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN
  return Number.isFinite(parsed) ? parsed : fallback
}

export function optionalNumberInput(value: unknown): number | undefined {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN
  return Number.isFinite(parsed) ? parsed : undefined
}

export function stringInput(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

export function booleanInput(value: unknown, fallback: boolean): boolean {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') return value.toLowerCase() === 'true'
  return fallback
}
