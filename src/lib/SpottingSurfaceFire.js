import { SpottingDistance } from "./SpottingDistance.js"

export const SpottingSurfaceFireParams = [
    {key: 'downwindCoverHt', type: 'treeHt', init: 0, units: 'ft', desc: "Downwind cover height"},
    {key: 'downwindOpenCanopy', type: 'boolean', init: false, units: 'ft', desc: "Downwind canopy is open"},
    {key: 'windSpeed20ft', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at 20-ft'},
    {key: 'flameLength', type: 'flameLength', init: 0, units: 'ft', desc: 'Surface fire maximum flame length'},
]

// Calculates maximum spotting distance from a surface fire.
export class SpottingSurfaceFire extends SpottingDistance {
    constructor(params=null) {
        super(SpottingSurfaceFireParams)
        // Must check for params here (rather than just in super())
        // since we have to invoke this derived update()
        if (params)
            this.update(params)
    }

    update(params) {
        this.refresh()

        const {windSpeed20ft=0, flameLength=0} = params

        // Determine maximum firebrand height (ft)
        if (windSpeed20ft > 0 && flameLength > 0) {
            const mph = windSpeed20ft / 88

            // f is function relating thermal energy to windspeed
            const f = 322 * (0.474 * mph)**-1.01

            // Byram's fireline intensity is derived back from flame length
            const byrams = (flameLength / 0.45)**(1 / 0.46)

            // Initial firebrand height (ft)
            this.firebrandHt = ((f * byrams) > 0) ? (1.055 * Math.sqrt(f * byrams)) : 0

            if (this.firebrandHt > 0)
                this.driftDistance = 5280 * (0.000278 * mph * this.firebrandHt**0.643)

            this.updateLevelDistance(params)
        }
        return this
    }
}
