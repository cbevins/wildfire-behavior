/**
 * A **fire behavior map** is a spatially explicit map of various fire behavior
 * characteristics such as spread rate, flame length, heat per unit area,
 * direction of maximum spread, scorch height, etc.  The *FlamMap* software
 * application, for example, produces fire characteristics maps on a WIndows computer.
 * 
 * The **FireBehaviorMapState** class is a state machine holding the FuelModel,
 * FuelBed, FuelIgnition, and FireBehavior sub-modules of all 53 'standard' fire
 * behavior fuel models (13 per Anderson and 40 per Scott & Burgan).
 * 
 * Clients of the FireBehaviorMapState class presumably have access to spatially explicit
 * raster files of fuel model, herb curing, fuel moisture, wind speed and direction,
 * and slope steepness and aspect.  At each point or cell of the sample area,
 * the required input parameters are gathered and a corresponding set of fire behavior
 * properties is estimated, presumably for storage in a new map.
 * 
 * LANDFIRE provides a particularly convenient source of map data on fire behavior fuel
 * models, slope, aspect, and canopy features used to estimate midflame wind speed.
 * 
 * Unlike FbfmChartState, the midflame wind speed usually needs to be estimated
 * from canopy and fuel bed structure properties, introducing a new sub-module into the sequence.
 * 
 * Like the FbfmChartState class, certain optimizations are introduced to more quickly
 * handle map-based input parameters.
 * 
 * First, FireBehaviorMapState stores FuelModel->FuelBed->FuelIgnition->FireBehavior
 * submodule instances for each of the 53 standard fire behavior fuel models.
 * Unlike FbfmChartState which shares a single input parameter set amongst all fuel models,
 * the FireBehaviorMapState dedicates a separate input parameter cache for each fuel model.
 * This allows us to take advantage of any contagion between map cells; if current
 * map point/cell is the same as the previous one, there is no need to re-determine its
 * fire behavior properties.
 */
import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior } from '#lib/index.js'
import { CanopyFuelIgnition, ActiveCrownFireBehavior, SpottingSurfaceFire } from '#lib'

const paramsTemplate = {
    // Seasonally variable
    curedHerb: 0,
    // Temporally variable parameters, possibly from a local weather station
    moistureDead1h: 0.05, moistureDead10h: 0.07, moistureDead100h: 0.09,
    moistureLiveHerb: 0.5, moistureLiveStem: 1.5, midflameWindSpeed: 0, windBearing: 0,
    // Spatially variable parameters, possibly from a LANDFIRE multi-band geotiff
    slopeRatio: 0, aspect: 180, canopyBase: 0, canopyHeight: 0, canopyCover: 0}

export class FireBehaviorMapState {
    constructor(addSurfaceSpotting=false, addCrownFire=false, addCrownSpotting=false) {
        // Determine which modules to support
        this.activeSurfaceSpotting = addSurfaceSpotting
        this.activeCrownFire = addCrownFire
        this.activeCrownSpotting = addCrownSpotting

        // Create and store the FuelModel, FuelBed, FuelIgnition, and FireBehavior for each fuelKey
        const fuelCatalog = new FuelModelCatalog()
        this.fbfm = new Array(256).fill(null)
        for (let fuelNum of fuelCatalog.getNumberKeys()) {
            const params = {fuelNum, ...paramsTemplate}
            const fuelModel = fuelCatalog.get(fuelNum)
            const fuelBed = new FuelBed({fuelModel, ...params})
            const fuelIgnition = new FuelIgnition({fuelBed, ...params})
            const fireBehavior = new FireBehavior({fuelIgnition, ...params})
            const isBurnable = fuelCatalog.isBurnable(fuelNum)
            const isCurable = fuelCatalog.isCurable(fuelNum)
            this.fbfm[fuelNum] = {params, fuelModel, fuelBed, fuelIgnition, fireBehavior, isBurnable, isCurable}

            // ActiveCrownFireBehavior.update() requires additional params:
            // - 'canopyFuelIgnition is the CanopyFuelIgnition() instance
            // - 'windSpeed20ft' is a new input param,
            // - 'surfaceFuelHpua' is available from the fbfm.fireBehavior.heatPerUnitArea
            // - 'canopyFuelHpua' can be estimated from canopyHeight, canopyBase, and canopyBulkDensity as follows:
            //      const canopyLength = canopyHeight - canopyBase
            //      const canopyBulkDensity = 0.02  // lb/ft3
            //      const canopyFuelLoad = calcCanopyFuelLoad({canopyLength, canopyBulkDensity})
            //      const canopyFuelHeat = 8000     // Btu/lb
            //      const canopyFuelHpua = calcCanopyFuelHpua({canopyFuelLoad, canopyFuelHeat})
            if (this.activeCrownFire) {
                this.fbfm[fuelNum].canopyFuelIgnition = new CanopyFuelIgnition()
                this.fbfm[fuelNum].crownFireBehavior = new ActiveCrownFireBehavior()
            }

            // Surface fire spotting distance requires additional params:
            // - 'downwindCoverHt', which can be the same as the input param 'canopyHeight',
            // - 'downwindOpenCanopy': false,      // TRUE if downwind canopy is open, FALSE if downwind canopy is closed
            // - 'windSpeed20ft',                  // Wind speed at 20 ft (ft/min).
            // - 'flameLength' is available from fbfm.fireBehavior.flameLength // Surface fire flame length (ft)
            if (this.activeSurfaceSpotting) {
                this.fbfm[fuelNum].surfaceSpotFlat = new SpottingSurfaceFire()
            }
        }
    }
    
    update(params) {
        // Use the params.fuelNum to access the current cell's applicable FuelBed, FuelIgnition, FireBehavior
        const fbfm = this.fbfm[params.fuelNum]

        // If the cell has unburnable fuel, no need to update its state
        if (! fbfm.isBurnable)
            return fbfm

        const {fuelModel, fuelBed, fuelIgnition} = fbfm

        // Update fbfm.fuelBed if the cell has curable fuel and the cured fraction has changed
        const updateFuelBed = (fbfm.isCurable && params.curedHerb !== fbfm.params.curedHerb)

        // Update fbfm.fuelIgnition if the cell has different fuel moistures than the current state
        const updateFuelIgnition = (
            params.moistureDead1h !== fbfm.params.moistureDead1h
            || (params.moistureDead10h !== fbfm.params.moistureDead10h && fuelBed.moistureClasses.has('moistureDead10h'))
            || (params.moistureDead100h !== fbfm.params.moistureDead100h && fuelBed.moistureClasses.has('moistureDead100h'))
            || (params.moistureLiveHerb !== fbfm.params.moistureLiveHerb && fuelBed.moistureClasses.has('moistureLiveHerb'))
            || (params.moistureLiveStem !== fbfm.params.moistureLiveStem && fuelBed.moistureClasses.has('moistureLiveStem')))
        
        // Update fbfm.fireBehavior if the wind or slope params have changed
        const updateFireBehavior = (
            params.midflameWindSpeed !== fbfm.params.midflameWindSpeed
            || params.windBearing !== fbfm.params.windBearing
            || params.slopeRatio !== fbfm.params.slopeRatio
            || params.aspect !== fbfm.params.aspect)
        
        if (updateFuelBed) fbfm.fuelBed.update({fuelModel, ...params})
        if (updateFuelIgnition) fbfm.fuelIgnition.update({fuelBed, ...params})
        if (updateFireBehavior) fbfm.fireBehavior.update({fuelIgnition, ...params})
        return fbfm
    }
}