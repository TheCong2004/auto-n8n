import { INodeCredential, INodeParams } from '../src/Interface'

class OmniRouteApi implements INodeCredential {
    label: string
    name: string
    version: number
    inputs: INodeParams[]

    constructor() {
        this.label = 'OmniRoute API'
        this.name = 'omniRouteApi'
        this.version = 1.0
        this.inputs = [
            {
                label: 'OmniRoute API Key',
                name: 'omniRouteApiKey',
                type: 'password'
            }
        ]
    }
}

module.exports = { credClass: OmniRouteApi }
