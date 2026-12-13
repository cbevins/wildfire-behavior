/**
 * A simple surface fire behavior state module.
 */

import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior } from '#lib'

const initialParams = {
    // FuelBed
    fuelKey: 124,
    curedHerb: 0.778,
    // FuelIgnition
    moistureDead1h: 0.05,
    moistureDead10h: 0.07,
    moistureDead100h: 0.09,
    moistureLiveHerb: 0.5,
    moistureLiveStem: 1.5,
    // MidflameWindSpeed
    wsrf: 1,
    windSpeed20ft: 10*88,
    canopyHeight: 0,
    canopyBase: 0,
    canopyCover: 0,
    // FireBehavior
    midflameWindSpeed: 10*88,
    windBearing: 90,
    slopeRatio: 0.25,
    aspect: 180,
    limitWindSpeedFactor: true,
    limitSpreadRateToWindSpeed: true,
    // FireEllipse
    headingSpreadRate: 0,
    headingFromNorth: 0,
    lengthWidthRatio: 1,
    flameLength: 0,
    // FireSize
    elapsedTime: 1,
    ignEast: 0,
    ignNorth: 0,
    // FireVectorBeta, FireVectorPsi
    betaFromHead: 45,
    psiFromHead: 45,
    calcFlameLength: true,
    // SurfaceSpotFlat
    downwindCoverHt: 0,  // Downwind tree/vegetation cover height (ft).
    downwindOpenCanopy: false,      // TRUE if downwind canopy is open, FALSE if downwind canopy is closed
    // windSpeed20ft,   (already defined)
    // flameLength: 0, // Surface fire flame length (ft)

    // SpottingDistanceTopog
    flatDistance: 0,        // Spotting distance over flat terrain (ft)
    location: 'ridgetop',   // 'midslopeWindward', 'valleyBottom', 'midslopeLeeward', or 'ridgeTop'
    ridgeToValleyDist: 0,   // Horizontal distance from ridge top to valley bottom (ft)
    ridgeToValleyElev: 0,   // Vertical distance from ridge top to valley bottom (ft)
    
    // crown fire
    // windSpeed20ft,   already defined
    canopyBulkDensity: 0,
    canopyFuelLoad: 0,
    canopyFuelHeat: 8000,
    canopyFuelHpua: 0,
}

const initialConfig = {
    fuelCatalog: true,
    fuelBed: true,
    fuelIgnition: true,
    midflameInput: true, midflameWrsf: false, midflameFuelCanopy: false,
    fireBehavior: true,
    surfaceFire: true,
    surfaceSpottingLevel: true,
    surfaceSpottingTopog: false,
    crownFire: true,
    crownSpottingLevel: true,
    crownSpottingTopog: true,
    fireEllipse: true,
    fireEllipseLinked: false,
    fireSize: true,
    fireVectorHead: true,
    fireVectorBack: true,
    fireVectorBeta: true,
    fireVectorPsi: true,
}
export class WildfireState {
    constructor(params=initialParams, config=initialConfig) {
        this.configure(config)
        this.fuelCatalog = new FuelModelCatalog()
        this.fuelModel = null
        this.fuelBed = new FuelBed()
        this.fuelIgnition = new FuelIgnition()
        this.fireBehavior = new FireBehavior()
        this.update(params)
    }
    configure(config) {
        if (config.fireVectorHead || config.fireVectorBack || config.fireVectorBeta || config.fireVectorPsi) {
            config.fireSize = true
        }
        if (config.fireSize) {
            config.fireEllipse = true
        }
        if (config.fireEllipse && config.fireEllipseLinked) {
            config.surfaceFire = true
        }
        if (config.surfaceSpottingTopog) {
            config.surfaceSpottingLevel = true
        }
        if (config.surfaceSpottingLevel) {
            config.surfaceFire = true
        }
        if (config.surfaceFire) {
            config.fuelCatalog = true
            config.fuelBed = true
            config.fuelIgnition = true
            config.fireBehavior = true
        }
        if (config.crownSpottingTopog) {
            config.crownSpottingLevel = true
        }
        if (config.crownSpottingLevel) {
            config.crownFire = true
        }
        if (config.crownFire) {
            config.crownFuelIgnition = true
        }
        this.uses = config
    }

    whatChanged(params, everything=false) {
        const changed = {}
        for(let prop of initialParams) {
            changed[prop] = (everything) ? true : this.params !== params[prop]
        }

        changed.fuelMoisture = changed.moistureDead1h
            || changed.moisture10h
            || changed.moisture100h
            || changed.moistureLiveHerb
            || changed.moistureLiveStem

        changed.topog = changed.flatDistance    // Spotting distance over flat terrain (ft)
            || changed.location                 // 'midslopeWindward', 'valleyBottom', 'midslopeLeeward', or 'ridgeTop'
            || changed.ridgeToValleyDist        // Horizontal distance from ridge top to valley bottom (ft)
            || changed.ridgeToValleyElev        // Vertical distance from ridge top to valley bottom (ft)

        changed.fuelBed = changed.fuelKey
            || changed.curedHerb

        changed.fuelIgnition = changed.fuelBed
            || changed.fuelMoisture

        changed.fireBehavior = changed.fuelIgnition
            || changed.midflameWindSpeed
            || changed.windBearing
            || changed.slopeRatio
            || changed.aspect
            || changed.limitWindSpeedFactor
            || changed.limitSpreadRateToWindSpeed

        changed.surfaceSpotting = changed.fireBehavior
        changed.surfaceSpottingTopog =  changed.surfaceSpotting || changed.topog

        changed.fireEllipse = false
        if (this.uses.fireEllipse) {
            if (this.uses.fireEllipseLinked) {
                changed.fireEllipse = changed.fireBehavior
            } else {
                changed.fireEllipse = changed.headingSpreadRate
                    || changed.headingFromNorth
                    || changed.flameLength
                    || changed.lengthWidthRatio
            }
        }

        changed.fireSize = changed.fireEllipse
            || changed.elpasedTime
            || changed.ignEast
            || changed.ignNorth

        changed.fireVectorHead = changed.fireSize
        changed.fireVectorBack = changed.fireSize
        changed.fireVectorBeta = changed.fireSize || changed.betaFromHead
        changed.fireVectorPsi = changed.fireSize || changed.psiFromHead

        changed.crownFuelIgnition = changed.fuelMoisture
        changed.crownFireBehavior = changed.crownFuelIgnition
            || changed.windSpeed20ft
            || changed.windBearing

        changed.crownSpotting = changed.crownFireBehavior
        changed.crownSpottingTopog =  changed.crownFireSpotting || changed.topog

    }

    update(params, everything=false) {
        this.whatChanged(params, everything)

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
