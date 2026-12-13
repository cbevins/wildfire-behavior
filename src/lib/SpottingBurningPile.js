import { SpottingDistance } from "./SpottingDistance.js"

export const SpottingBurningPileParams = [
    {key: 'downwindCoverHt', type: 'treeHt', init: 0, units: 'ft', desc: "Downwind cover height"},
    {key: 'downwindOpenCanopy', type: 'boolean', init: false, units: 'ft', desc: "Downwind canopy is open"},
    {key: 'windSpeed20ft', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at 20-ft'},
    {key: 'flameHt', type: 'flameHt', init: 0, units: 'ft', desc: "Burning pile's flame height"},
]

// Calculates maximum spotting distance from a burning pile.
export class SpottingBurningPile extends SpottingDistance {
    constructor(params=null) {
        super(SpottingBurningPileParams, params)
        // Must check for params here (rather than just in super())
        // since we have to invoke this derived update()
        if (params)
            this.update(params)
    }
    
    update(params) {
        this.refresh()
        const {windSpeed20ft=0, flameHt=0} = params
        if (windSpeed20ft > 0 && flameHt > 0) {
            // Determine maximum firebrand height (ft)
            this.firebrandHt = 12.2 * flameHt
            this.updateLevelDistance(params)
        }
        return this
    }
}
