// Base class for all wildfire-bvehavior modules

export class WildfireBehaviorModule {
    constructor(paramDocs, propDocs) {
        this.updates = 0
        this.paramDocs = paramDocs
        this.propDocs = propDocs
        this.initProps()
    }

    initProps() {
        for(let {key, init} of this.propDocs)
            this[key] = init
    }

    refresh() {
        this.initProps()
        this.updates++
    }
}
