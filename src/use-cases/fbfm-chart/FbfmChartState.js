/**
 * A **fire characteristics chart** plots one or more fuel-weather-site conditions
 * on a graph whose x-axis is the maximum fire spread rate, and whose y-axes
 * are the fireline intensity and flame length.  It is a good device for
 * evaluating the relative fire behavior between the various 
 * fire behavior fuel models.
 * 
 * The **FbfmChartState** class is a state machine holding FuelModel, FuelBed, FuelIgnition,
 * and FireBehavior sub-modules of all 53 'standard' fire behavior fuel models
 * (13 per Anderson and 40 per Scott & Burgan) under a single set of fuel curing,
 * fuel moisture, midflame wind speed, and slope steepness input conditions.
 *
 * The relative cost of updating each sub-module state (seconds per million update() calls) are:
 * - FuelBed.update()      10.65 sec/million   49.3 % of time
 * - FuelIgnition.update()  5.08 sec/million   23.5 % of time
 * - FireBehavior.update()  5.85 sec/million   27.1 % of time
 * 
 * The FireChartState machine demonstrates a couple of optimizations:
 * 
 * First, by keeping a separate state for each of the FBFMs, only the FuelBed of the
 * 17 models with curable fuel ever needs updating, cutting computation time in half.
 * 
 * Second, by saving a copy of the current states' input parameters, we can determine
 * which of the FuelBed-FuelIgnition-FireBehavior submodules must be updated when a new
 * set of inputs is received.  For example:
 * - FuelBed.update() only needs to be invoked by 17 of the fuel models when just the curedHerb changes
 * - FuelIgnition.update() only needs to be invoked by:
 *      - 17 of the fuel models when just the moistureLiveHerb changes
 *      - 23 of the fuel models when just the moistureLiveHerb changes
 *      - 32 of the fuel models when just the moistureDead100h changes
 *      - 43 of the fuel models when just the moistureDead10h changes
 */
import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior } from '#lib/index.js'

export const FbfmChartInputTemplate = {
    curedHerb: 0,
    moistureDead1h: 0.1,
    moistureDead10h: 0.1,
    moistureDead100h: 0.1,
    moistureLiveHerb: 3,
    moistureLiveStem: 3,
    midflameWindSpeed: 0,
    windBearing: 0,
    slopeRatio: 0,
    aspect: 180,
}

export class FbfmChartState {
    constructor() {
        const fuelCatalog = new FuelModelCatalog()
        this.map = new Map()
        this.fbfm = []
        this.params = {...FbfmChartInputTemplate}
        for (let fuelKey of fuelCatalog.getNumberKeys()) {
            if (fuelCatalog.isBurnable(fuelKey)) {
                const isCurable = fuelCatalog.isCurable(fuelKey)
                const fuelModel = fuelCatalog.get(fuelKey)
                const fuelBed = new FuelBed({fuelModel, ...this.params})
                const fuelIgnition = new FuelIgnition({fuelBed, ...this.params})
                const fireBehavior = new FireBehavior({fuelIgnition, ...this.params})
                const data = {fuelKey, isCurable, fuelModel, fuelBed, fuelIgnition, fireBehavior, changed: true}
                this.fbfm.push(data)
                this.map.set(fuelModel.number, data)
                this.map.set(fuelModel.code, data)
            }
        }
    }

    update(params) {
        // 17 standard FBFM have curable fuel
        const changedCuring = this.params.curedHerb !== params.curedHerb
        // All 53 standard FBFM utilize the 1-h dead fuel moisture
        const changed1h = this.params.moistureDead1h !== params.moistureDead1h
        // 43 standard FBFM utilize the 1-0h dead fuel moisture
        const changed10h = this.params.moistureDead10h !== params.moistureDead10h
        // 32 standard FBFM utilize the 100-h dead fuel moisture
        const changed100h = this.params.moistureDead100h !== params.moistureDead100h
        // 17 standard FBFM utilize the live herb fuel moisture
        const changedHerb = this.params.moistureLiveHerb !== params.moistureLiveHerb
        // 23 standard FBFM utilize the live stem fuel moisture
        const changedStem = this.params.moistureLiveStem !== params.moistureLiveStem

        const changedWindSlope = (
            this.params.midflameWindSpeed !== params.midflameWindSpeed
            || this.params.slopeRatio !== params.slopeRatio)

        // Update each fire behavior fuel models accordingly
        for(let fbfm of this.fbfm) {
            const {fuelModel, fuelBed, fuelIgnition} = fbfm
            fbfm.changed = false
            // Update fuelBed only if the curing fraction has changed
            // and only for the 17 of the 53 standard FBFM that have curable fuel.
            if (fbfm.isCurable && changedCuring) {
                fbfm.changed = true
                fbfm.fuelBed.update({fuelModel, ...params})
                fbfm.fuelIgnition.update({fuelBed, ...params})
                fbfm.fireBehavior.update({fuelIgnition, ...params})
            } else if ( (changed1h && fuelBed.moistureClasses.has('moistureDead1h'))
                || (changed10h && fuelBed.moistureClasses.has('moistureDead10h'))
                || (changed100h && fuelBed.moistureClasses.has('moistureDead100h'))
                || (changedHerb && fuelBed.moistureClasses.has('moistureLiveHerb'))
                || (changedStem && fuelBed.moistureClasses.has('moistureLiveStem'))) {
                fbfm.changed = true
                fbfm.fuelIgnition.update({fuelBed, ...params})
                fbfm.fireBehavior.update({fuelIgnition, ...params})
            } else if (changedWindSlope) {
                fbfm.changed = true
                fbfm.fireBehavior.update({fuelIgnition, ...params})
            }
        }
        // Store the input parameters for the current state
        this.params = {...params}
        return this
    }
}
