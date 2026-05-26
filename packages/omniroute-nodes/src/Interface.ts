export interface ICommonObject {
    [key: string]: any
}

export interface INodeParams {
    label: string
    name: string
    type: string
    default?: any
    optional?: boolean
    description?: string
    placeholder?: string
    hint?: {
        label: string
        value: string
    }
    warning?: string
    rows?: number
    acceptVariable?: boolean
    list?: boolean
    options?: any[]
    loadMethod?: string
    refresh?: boolean
    additionalParams?: boolean
    step?: number
    credentialNames?: string[]
}

export interface INodeOutputsValue {
    label: string
    name: string
    baseClasses: string[]
    isAnchor?: boolean
}

export interface INodeData {
    id: string
    label: string
    name: string
    version: number
    inputs?: ICommonObject
    outputs?: ICommonObject
    credential?: string
}

export interface INode {
    label: string
    name: string
    version: number
    description?: string
    type: string
    icon?: string
    category: string
    tags?: string[]
    baseClasses: string[]
    credential?: INodeParams
    inputs?: INodeParams[]
    outputs?: INodeOutputsValue[]
    loadMethods?: {
        [key: string]: (nodeData: INodeData, options: ICommonObject) => Promise<any>
    }
    init?(nodeData: INodeData, input: string, options: ICommonObject): Promise<any>
    run?(nodeData: INodeData, input: string, options: ICommonObject): Promise<any>
}

export interface INodeCredential {
    label: string
    name: string
    version: number
    inputs: INodeParams[]
}

export interface INodeOptionsValue {
    label: string
    name: string
    description?: string
}

export interface IDatabaseEntity {
    [key: string]: any
}
