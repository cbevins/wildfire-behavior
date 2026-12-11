/**
 * A simple surface fire behavior state module.
 * ```
 * const state = new FbfmFireBehavior(params)
 * console.log(state)
 */

import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior} from '#lib'

const initialParams = {
    fuelKey: 101,
    curedHerb: 1,
    moistureDead1h: 0.01,
    moistureDead10h: 0.01,
    moistureDead100h: 0.01,
    moistureLiveHerb: 0.01,
    moistureLiveStem: 0.01,
    midflameWindSpeed: 10*88,
    windBearing: 0,
    slopeRatio: 0,
    aspect: 180,
    limitWindSpeedFactor: true,
    limitSpreadRateToWindSpeed: true,
}

export class FbfmFireBehavior {
    constructor(params=initialParams) {
        this.fuelCatalog = new FuelModelCatalog()
        this.fuelModel = null
        this.fuelBed = new FuelBed()
        this.fuelIgnition = new FuelIgnition()
        this.fireBehavior = new FireBehavior()
        this.update(params)
    }
    update(params) {
        this.fuelModel = this.fuelCatalog.get(params.fuelKey)
        this.fuelBed.update({
            fuelModel: this.fuelModel,
            curedHerb: params.curedHerb})
        this.fuelIgnition.update({
            fuelBed: this.fuelBed,
            moistureDead1h: params.moistureDead1h,
            moistureDead10h: params.moistureDead10h,
            moistureDead100h: params.moistureDead100h,
            moistureLiveHerb: params.moistureLiveHerb,
            moistureLiveStem: params.moistureLiveStem,
        })
        this.fireBehavior.update({
            fuelIgnition: this.fuelIgnition,
            midflameWindSpeed: params.midflameWindSpeed,
            windBearing: params.windBearing,
            slopeRatio: params.slopeRatio,
            aspect: params.aspect,
            limitWindSpeedFactor: params.limitWindSpeedFactor,
            limitSpreadRateToWindSpeed: params.limitSpreadRateToWindSpeed,
        })    
        return this
    }
}
