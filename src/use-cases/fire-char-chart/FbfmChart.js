// The FbfmChart class specializes the FbfmChartState class
// so that update() returns an array of fire behavior chart values for each FBFM
// instead of returning the FbfmChartState instance reference.

import { FbfmChartState } from './FbfmChartState.js'

export class FbfmChart extends FbfmChartState {
    constructor() {
        super()
    }
    update(params) {
        super.update(params)
        const results = []
        for(let fbfm of this.fbfm) {
            const {number, code} = fbfm.fuelModel
            const {headingSpreadRate, flameLength, firelineIntensity} = fbfm.fireBehavior
            results.push({number: number, code, ros: headingSpreadRate, flame: flameLength,
                fli: firelineIntensity, changed: fbfm.changed})
        }
        return results
    }
}
