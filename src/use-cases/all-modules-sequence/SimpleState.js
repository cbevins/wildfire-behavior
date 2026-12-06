/**
 * simpleState.js refactors simple2.js as a state machine in the SimpleState class.
 * See the runSimplaeState() function at the end of the file for usage.
 * 
 * All inputs are specified in a single params object (use the 'simpleStateParams' as a template).
 * 
 * This is not optimized in any manner in that all modules are updated with each update() call.
 * But is still suitable for producing in cases where the input params are (semi-) random or
 * unknown in advance.  One such use-case is producing FlamMap style maps from LANDFIRE
 * fuel model, slope, aspect arrays and local wind and fuel moisture inputs.
 * 
 */
import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior, FireShape, FireSize, calcMidflameWsrf } from '#lib/index.js'
import { FireVectorBack, FireVectorBeta, FireVectorBeta6, FireVectorHead, FireVectorPsi } from '#lib/index.js'
import { CanopyFuelBed, CanopyFuelIgnition, ActiveCrownFireBehavior } from '#lib'
import { calcCanopyMidflameWsrf, calcCanopyFuelLoad, calcCanopyFuelHpua } from "#lib"
import { SpottingSurfaceFire, SpottingBurningPile, spottingTopography } from "#lib"
import { bp6Params } from '../exampleParams.js'

export class SimpleState {
    constructor(params=null, config={}) {
        // Start with full compliment of default parameters,
        // then over-write with any client-specific values
        this.params = {...bp6Params, ...params}
        this.fuelCatalog = new FuelModelCatalog()
        this.canopyFuelBed = new CanopyFuelBed()
        this.fuelModel = null
        this.fuelBed = new FuelBed()
        this.fuelIgnition = new FuelIgnition()
        this.canopyFuelIgnition = new CanopyFuelIgnition()

        this.canopyWsrf = 1
        this.fuelBedWsrf = 1
        this.wsrf = 1
        this.fireBehavior = new FireBehavior()

        this.canopyLength = 0
        this.canopyLoad = 0
        this.canopyHpua = 0
        this.crownFireBehavior = new ActiveCrownFireBehavior()

        this.fireShape = new FireShape()
        this.fireSize = new FireSize()
        this.headVector = new FireVectorHead()
        this.backVector = new FireVectorBack()
        this.beta5Vector = new FireVectorBeta()
        this.beta6Vector = new FireVectorBeta6()
        this.psiVector = new FireVectorPsi()

        this.spotSurfaceFlat = new SpottingSurfaceFire()
        this.spotSurfaceTopo = 0

        this.spotPileFlat = new SpottingBurningPile()
        this.spotPileTopo = 0

        this.config = {
            canopyFuelLoad: 'estimated',    // 'input', 'estimated'
            midflameWindSpeed: 'input', // 'input', 'fromWsrf', 'fromFuelCanopy', 'fromFuel', 'fromCanopy'
        }
        this.configure(config)
        this.update(this.params)
    }
    configure(config) {
        this.config = {...this.config, ...config}
        return this
    }
    update(params) {
        // Store a *copy* of the params
        this.params = {...params}

        // Get the requested fuel model by number or alpha code:
        this.fuelModel = this.fuelCatalog.get(params.fuelKey)

        // Condition the fuel bed with current cured fuel fractions:
        this.fuelBed.update({fuelModel: this.fuelModel, ...params})

        // Apply effects of fuel moisture on fuel bed ignition process:
        this.fuelIgnition.update({fuelBed: this.fuelBed, ...params})
        this.canopyFuelIgnition.update({fuelBed: this.canopyFuelBed, ...params})

        // If configured to etimate the midflame wind speed,
        // determine the wind speed reduction factor from canopy and fuel bed props
        if (this.config.midflameWindSpeed === 'input') {
            // nothing to do, but params.midflameWindSpeed must be defined
        } else if (this.config.midflameWindSpeed === 'fromWsrf') {
            // params.wsrf must be defined!
            params.midflameWindSpeed = params.windSpeed20ft * params.wsrf
        } else { // if (this.config.midflameWindSpeed === 'fromFuelCanopy') {
            // params.canopyBase, params.canopyHeight, params.canopyCover must be defined
            this.canopyWsrf = calcCanopyMidflameWsrf(params)  // informational
            this.fuelBedWsrf = this.fuelBed.midflameWsrf
            params.wsrf = calcMidflameWsrf({fuelBed: this.fuelBed, ...params})
            params.midflameWindSpeed = params.windSpeed20ft * params.wsrf
        }

        // Apply the effects of wind and slope to the fuel bed's fire behavior:
        this.fireBehavior.update({fuelIgnition: this.fuelIgnition, ...params})

        // If crown fire modeling, need crown fuel load, HPUA:

        // Canopy fuel load could be input from params.canopyFuelLoad,
        if (this.config.canopyFuelLoad === 'input') {
            // nothing to do
        }
        // or estimated from params.canopyHeight, params.canopyBase, and params.canopyBulkDensity
        else if (this.config.canopyFuelLoad === 'estimated') {
            params.canopyLength = params.canopyHeight - params.canopyBase
            params.canopyFuelLoad = calcCanopyFuelLoad(params)
        }

        // canopy fuel heat per unit area could be input
        if (this.config.canopyFuelHpua === 'input') {
            // nothing to do
        }
        // or estimated from client-provided params.canopyFuelLoad and params.canopyFuelHpua
        else if (this.config.canopyFuelHpua === 'estimated') {
            params.canopyFuelHpua = calcCanopyFuelHpua(params)
        }

        // Apply 20-ft wind, surface HPUA, and canopyHpua to crown fire
        this.crownFireBehavior.update({
            canopyFuelIgnition: this.canopyFuelIgnition,
            windSpeed20ft: params.windSpeed20ft,            // wind speed at 20-ft (ft/min)
            canopyFuelHpua: params.canopyHpua,              // canopy fuel heat per unit area (Btu/ft2)
            surfaceFuelHpua: this.fireBehavior.heatPerUnitArea,  // Btu/ft2
        })
        
        // Determine fire's elliptical shape from fire spread rate, bearing, andl/w ratio
        const {headingSpreadRate, headingFromNorth, lengthWidthRatio, flameLength} = this.fireBehavior
        this.fireShape.update({headingSpreadRate, headingFromNorth, flameLength, lengthWidthRatio})
        
        // Determine the fire spread distance, size, and location
        this.fireSize.update({fireShape: this.fireShape, ...params})

        // Determine the fire spread rate, distance, and intensity from the *ignition point*
        // at some angle from the fire head:
        this.headVector.update({fireSize: this.fireSize})
        this.backVector.update({fireSize: this.fireSize})
        this.beta5Vector.update({fireSize: this.fireSize, ...params})
        this.beta6Vector.update({fireSize: this.fireSize, ...params})

        // Determine the fire spread rate, distance, and intensity from a "fire front"
        // at some angle from the fire head:
        this.psiVector.update({fireSize: this.fireSize, ...params})

        // Surface spotting distance from params.{downwindCoverHt, downwindOpenCanopy, windSpeed20ft}
        // If linked, use fireBehavior.flameLength, else use params.surfaceSpottingFlameLength
        this.spotSurfaceFlat.update({flameLength: this.fireBehavior.flameLength, ...params})
        // from params.{location, ridgeToValleyDist, ridgeToValleyElev}
        this.spotSurfaceTopo = spottingTopography({flatDistance: this.spotSurfaceFlat.levelDistance, ...params})

        // Burning pile spotting distance from params.{downwindCoverHt, downwindOpenCanopy, windSpeed20ft, flameHt}
        this.spotPileFlat.update(params)
        // from params.{location, ridgeToValleyDist, ridgeToValleyElev}
        this.spotPileTopo = spottingTopography({flatDistance: this.spotPileFlat.levelDistance, ...params})
    }
}
