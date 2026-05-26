import fs from 'fs'
import path from 'path'
import { ICommonObject, INodeData } from '../Interface'

export function getBaseClasses(targetClass: unknown): string[] {
  const baseClasses: string[] = []
  const skipClassNames = new Set(['BaseLangChain', 'Serializable'])

  if (targetClass instanceof Function) {
    let baseClass: any = targetClass
    while (baseClass) {
      const nextBaseClass = Object.getPrototypeOf(baseClass)
      if (nextBaseClass && nextBaseClass !== Object && nextBaseClass.name) {
        baseClass = nextBaseClass
        if (!skipClassNames.has(baseClass.name)) baseClasses.push(baseClass.name)
      } else {
        break
      }
    }
  }

  return baseClasses
}

export async function getCredentialData(selectedCredentialId: string, options: ICommonObject): Promise<ICommonObject> {
  if (!selectedCredentialId) return {}

  const appDataSource = options.appDataSource
  const databaseEntities = options.databaseEntities
  if (!appDataSource || !databaseEntities?.Credential) return {}

  const credential = await appDataSource.getRepository(databaseEntities.Credential).findOneBy({
    id: selectedCredentialId
  })
  if (!credential?.encryptedData) return {}

  return decryptCredentialData(String(credential.encryptedData))
}

export function getCredentialParam(paramName: string, credentialData: ICommonObject, nodeData: INodeData, defaultValue?: unknown): unknown {
  return nodeData.inputs?.[paramName] ?? credentialData[paramName] ?? defaultValue
}

async function decryptCredentialData(encryptedData: string): Promise<ICommonObject> {
  const decryptedDataStr = await decryptAesCredential(encryptedData)
  if (!decryptedDataStr) return {}
  return JSON.parse(decryptedDataStr) as ICommonObject
}

async function decryptAesCredential(encryptedData: string): Promise<string> {
  const cryptoJs = require('crypto-js') as any
  const encryptKey = await getEncryptionKey()
  const decryptedData = cryptoJs.AES.decrypt(encryptedData, encryptKey)
  return decryptedData.toString(cryptoJs.enc.Utf8)
}

async function getEncryptionKey(): Promise<string> {
  if (process.env.FLOWISE_SECRETKEY_OVERWRITE) return process.env.FLOWISE_SECRETKEY_OVERWRITE

  const keyPath = process.env.SECRETKEY_PATH
    ? path.join(process.env.SECRETKEY_PATH, 'encryption.key')
    : findEncryptionKeyPath()

  if (!keyPath) return ''
  return fs.promises.readFile(keyPath, 'utf8')
}

function findEncryptionKeyPath(): string {
  const home = process.env.USERPROFILE || process.env.HOME || process.cwd()
  const checkPaths = [
    path.join(process.cwd(), 'encryption.key'),
    path.join(process.cwd(), 'server', 'encryption.key'),
    path.join(home, '.flowise', 'encryption.key')
  ]

  return checkPaths.find((checkPath) => fs.existsSync(checkPath)) ?? ''
}
