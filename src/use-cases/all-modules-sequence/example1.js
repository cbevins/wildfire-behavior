/**
 * example1.js demonstrates the calling sequence of all the wildland fire behavior
 * classes and functions and their fuel, moisture, wind, and slope input parameters.
 * 
 * The sample output diplays some of the more interesting fire behavior spread rate,
 * intensity, size, distance, and location properties estimated by each module.
 */

import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior, FireShape, FireSize } from "#lib"
import { FireVectorBack, FireVectorBeta, FireVectorBeta6, FireVectorHead, FireVectorPsi } from '#lib'
import { calcCanopyFuelLoad, calcCanopyFuelHpua } from "#lib"
import { CanopyFuelIgnition, ActiveCrownFireBehavior } from '#lib'
import { MidflameFromInput, MidflameFromWsrf, MidflameFromFuelCanopy } from "#lib"
import { SpottingSurfaceFire, SpottingBurningPile, spottingTopography } from "#lib"
import { fmt } from '../utils.js'

export function example1() {
    // Result tables
    const results = []
    const vectors = []

    // Utility output functions
    function log(property, value, units) {
        results.push({property, value: value, units})
    }
    function logVector(label, vector) {
        let {spreadRate, bearing, angleFromHead, distance, flameLength, east, north} = vector
        vectors.push({label, angleFromHead: fmt(angleFromHead), bearing: fmt(bearing), spreadRate: fmt(spreadRate),
            distance: fmt(distance), flameLength: flameLength, east: fmt(east), north: fmt(north)})
    }

    //------------------------------------------------------------------------------
    // 1 - Define available fuel models.

    // 1.1 - Create a catalog of the 13 Anderson and 40 Scott & Burgan surface fire behavior fuel models:
    const fuelCatalog = new FuelModelCatalog()

    // 1.2 - Add any custom fuel models to the fuel catalog:

    //------------------------------------------------------------------------------
    // 2 - Select a surface fuel model.
    // Here we use Scott and Burgan's fuel model "gs4" (number 124) for "high load, humid climate grass-shrub"
    // which has all 3 dead fuel size classes, live stemwood, and curable herbs:
    const fuelKey = "gs4"
    const fuelModel = fuelCatalog.get(fuelKey)

    log('Fuel Model Key', fuelKey, 'string')
    log('Fuel Model Label', fuelModel.label, 'string')

    //------------------------------------------------------------------------------
    // 3 - Apply fuel model and curing conditions to create a fire simulation fuel bed.
    // Seventeen of the standard fire behavior fuel models have curable herbaceous fuels.
    // Here we use the "gs4" fuel mode from above with 50 percent herb curing:
    const fuelBed = new FuelBed({
        fuelModel,          // type: 'FuelModel', desc: 'Reference to a FuelModel instance from step 2)'
        curedHerb: 0.5,     // type: 'quantity', units: 'fraction', desc: 'Herbaceous fuel cured fraction'
    })

    log('Fuel Bed Surf Area/Vol', fuelBed.savr, 'ft2/ft3')

    //------------------------------------------------------------------------------
    // 4 - Apply fuel moisture conditions to the surface and/or crown fuels
    // to determine fuel ignition and fire properties under no slope or wind:

    // 4.1 - Create a FuelIgnition processor for the surface fire:
    const fuelIgnition = new FuelIgnition({
        fuelBed,                    // type: 'FuelBed', desc: 'Reference to a FuelBed instance (from step 2)'
        moistureDead1h: 0.05,       // type: 'quantity', units: 'ratio', desc: 'dead 1-h time-lag fuel moisture content',
        moistureDead10h: 0.07,      // type: 'quantity', units: 'ratio', desc: 'dead 10-h time-lag fuel moisture content',
        moistureDead100h: 0.09,     // type: 'quantity', units: 'ratio', desc: 'dead 100-h time-lag fuel moisture content',
        moistureLiveHerb: 0.5,      // type: 'quantity', units: 'ratio', desc: 'live herbaceous fuel moisture content',
        moistureLiveStem: 1.5,      // type: 'quantity', units: 'ratio', desc: 'live herbaceous fuel moisture content',
    })

    log('No-wind Spread Rate', fuelIgnition.noWindSpreadRate, 'ft/min')

    // 4.2 - Create a CanopyFuelIgnition processor for the crown fire (if needed)
    // to apply the effects of the *same* fuel moisture contents on the crown fuels:
    const canopyFuelIgnition = new CanopyFuelIgnition({
        moistureDead1h: 0.05,       // type: 'quantity', units: 'ratio', desc: 'dead 1-h time-lag fuel moisture content',
        moistureDead10h: 0.07,      // type: 'quantity', units: 'ratio', desc: 'dead 10-h time-lag fuel moisture content',
        moistureDead100h: 0.09,     // type: 'quantity', units: 'ratio', desc: 'dead 100-h time-lag fuel moisture content',
        moistureLiveHerb: 0.5,      // type: 'quantity', units: 'ratio', desc: 'live herbaceous fuel moisture content',
        moistureLiveStem: 1.5,      // type: 'quantity', units: 'ratio', desc: 'live herbaceous fuel moisture content',
    })

    //------------------------------------------------------------------------------
    // 5 - Determine the surface fuel *midflame* wind speed.
    const inputWindSpeed20ft = 40*88 // 40 mph in ft/min

    // 5.1 - Midflame wind speed can be a client input
    const inputMidflameWindSpeed = 0.5 * inputWindSpeed20ft
    const midflameFromInput = new MidflameFromInput({midflameWindSpeed: inputMidflameWindSpeed})
    log('5.1 MidflameFromInput midflameWindSpeed', midflameFromInput.midflameWindSpeed, 'ft/min')

    // 5.2 Or Midflame wind speed can be estimated from 20-ft wind speed and
    // an input 'wind speed reduction factor'
    const inputWsrf = 0.5
    const midflameFromWsrf = new MidflameFromWsrf({
        windSpeed20ft: inputWindSpeed20ft,
        wsrf: inputWsrf})
    log('5.2 MidflameFromWsrf windSpeed20ft', inputWindSpeed20ft, 'ft/min')
    log('5.2 MidflameFromWsrf wsrf', inputWsrf, 'fraction')
    log('5.2 MidflameFromWsrf midflameWindSpeed', midflameFromWsrf.midflameWindSpeed, 'ft/min')

    // 5.3 Midflame wind speed can be estimated from 20-ft wind speed
    // and the fuel bed (depth) and canopy properties:
    const inputCanopyHeight = 50
    const inputCanopyBase = 10
    const inputCanopyCover = 0.25
    const midflameFromFuelCanopy = new MidflameFromFuelCanopy({
        windSpeed20ft: inputWindSpeed20ft,
        canopyBase: inputCanopyBase,
        canopyHeight: inputCanopyHeight,
        canopyCover: inputCanopyCover,
        fuelWsrf: fuelBed.midflameWsrf,
    })
    log('5.3 MidflameFromFuelCanopy windSpeed20ft', inputWindSpeed20ft, 'ft/min')
    log('5.3 MidflameFromFuelCanopy canopyWsrf', midflameFromFuelCanopy.canopyWsrf, 'fraction')
    log('5.3 MidflameFromFuelCanopy fuelWsrf', fuelBed.midflameWsrf, 'fraction')
    log('5.3 MidflameFromFuelCanopy wsrf', midflameFromFuelCanopy.wsrf, 'fraction')
    log('5.3 MidflameFromFuelCanopy midflameWindSpeed', midflameFromFuelCanopy.midflameWindSpeed, 'ft/min')

    //------------------------------------------------------------------------------
    // 6 - Apply wind and slope effects to the surface and crown ignition properties
    // to determine maximum spread rate, intensity, and direction of maximum spread:

    // 6.1 - Create a FireBehavior processor for the surface fire:
    const fireBehavior = new FireBehavior({
        fuelIgnition,
        midflameWindSpeed: midflameFromFuelCanopy.midflameWindSpeed,
        windBearing: 90,    // type: 'quantity', units: 'deg', desc: 'wind heading direction in degrees clockwise from north'
        slopeRatio: 0.25,   // type: 'quantity', units: 'ratio', desc: 'slope steepness (vertical rise / horizonatl reach)'
        aspect: 180,        // type: 'quantity', units: 'deg', desc: 'down-slope direction in degrees clockwise from north'
        limitWindSpeedFactor: true,         // type: 'bool', desc: "If TRUE, Rothermel's limit on effective wind speed is applied"
        limitSpreadRateToWindSpeed: true,   // type: 'bool', desc: "If TRUE, then Andrew's limit of fire spread rate to effective wind speed is applied"
    })

    log('Heading Spread Rate', fireBehavior.headingSpreadRate, 'ft/min')
    log('Heading Direction', fireBehavior.headingFromNorth, 'Deg from North')
    log('Flame length', fireBehavior.flameLength, 'ft')
    log('Length-to-Width Ratio', fireBehavior.lengthWidthRatio, 'ratio')

    // 6.2 - Create a FireBehavior processor for the crown fire (if needed):
    // 6.2.1 - Determine canopy fuel load from canopyBulkDensity and canopyLength
    const inputCanopyBulkDensity = 0.02  // lb/ft3
    const canopyFuelLoad = calcCanopyFuelLoad({
        canopyLength: inputCanopyHeight - inputCanopyBase,
        canopyBulkDensity: inputCanopyBulkDensity
    })

    // 6.2.2 - Determine canopy fuel heat per unit area from canopyFuelLoad and canopyFuelHpua
    const canopyFuelHeat = 8000     // Btu/lb
    // MAKE THIS INTO A MODULE!
    const canopyFuelHpua = calcCanopyFuelHpua({canopyFuelLoad, canopyFuelHeat})

    // 6.2.3 - Create an ActiveCrownFireBehavior processor to determine crown fire
    // spread rate, flame length, and type (plume-dominated or wind-driven)
    // (Note: wind speed is *at 20-ft* and no slope steepness or aspect are required)
    const crownFire = new ActiveCrownFireBehavior({
        canopyFuelIgnition, // CanopyFuelIgnition reference from step 4.2
        windSpeed20ft: inputWindSpeed20ft,
        canopyFuelHpua,     // canopy fuel heat per unit area (Btu/ft2) (product of fuel load (lb/ft2) and fuel heat content (btu/lb))
        surfaceFuelHpua: fireBehavior.heatPerUnitArea,  // Btu/ft2
    })

    log('Crown Fire Spread Rate', crownFire.headingSpreadRate, 'ft/min')
    log('Crown Fire Flame Length', crownFire.flameLength, 'ft')
    log('Crown Fire Power Fire/Wind', crownFire.powerRatio, 'ratio')

    //------------------------------------------------------------------------------
    // 7 - Determine surface fire's elliptical shape and expansion rates.
    // Here we use the FireBehavior results from step 6.1,
    // but actual field observation values could be used as well:
    const {headingSpreadRate, headingFromNorth, lengthWidthRatio, flameLength} = fireBehavior
    const fireShape = new FireShape({
        headingSpreadRate,          // maximum fire spread rate (ft/min),
        headingFromNorth,           // fire direction of maximum spread (degrees clockwise from north)
        flameLength,                 // flame length at fire head (ft)
        lengthWidthRatio,           // fire ellipse length-to-width ratio
    })

    log('Backing Spread Rate', fireShape.backingSpreadRate, 'ft/min')

    //------------------------------------------------------------------------------
    // 8 - Determine surface fire ellipse size and perimeter at some time after ignition:
    const fireSize = new FireSize({
        fireShape,          // FireShape reference from step 7
        elapsedTime: 60,    // time since ignition (min)
        ignEast: 0,         // ignition point easting (x-coordinate)
        ignNorth: 0,        // ignition point northing (y-coordinate)
    })

    log('Fire Area', fireSize.area, 'ft2')
    log('Fire Perimeter', fireSize.perimeter, 'ft')
    log('Fire Length', fireSize.length, 'ft')
    log('Fire Width', fireSize.width, 'ft')

    //------------------------------------------------------------------------------
    // 9 - Determine the fire ellipse spread rate, distance, intensity and position
    // along various fire vectors:

    // 9.1 - Fire vectors at the ellipse head and back:
    const head = new FireVectorHead({fireSize, calcFlameLength: true})
    const back = new FireVectorBack({fireSize, calcFlameLength: true})

    logVector('Heading Vector', head)
    logVector('Backing Vector', back)

    // 9.2 - Fire vectors from the *ignition point* at some angle clockwise (beta)
    // from the fire ellipse head:
    const beta5 = new FireVectorBeta({fireSize, betaFromHead: 45, calcFlameLength: true})
    const beta6 = new FireVectorBeta6({fireSize, betaFromHead: 45, calcFlameLength: true})

    logVector('Beta (v5) at 45-deg', beta5)
    logVector('Beta (v6) at 45-deg', beta6)

    // 9.3 - Fire vector from a *fire front* at some angle clockwise (psi)
    // from the wind bearing (or the fire ellipse heading):
    const psi = new FireVectorPsi({fireSize, psiFromHead: 45})

    logVector('Psi at 45-deg from wind', psi)

    //------------------------------------------------------------------------------
    // 10 - Determine surface fire spotting distance

    // 10.1 - First determine spotting distance over flat terrain:
    const spotSurfaceFlat = new SpottingSurfaceFire({
        downwindCoverHt: inputCanopyHeight,
        downwindOpenCanopy: (inputCanopyCover < 0.5),
        windSpeed20ft: inputWindSpeed20ft,
        flameLength: fireBehavior.flameLength // Surface fire flame length (ft)
    })

    log('Surface firebrand height', spotSurfaceFlat.firebrandHt, 'ft')
    log('Surface spotting distance', spotSurfaceFlat.levelDistance, 'ft')

    // 10.2 - Then apply effects of topography on spotting distance
    const spotSurfaceTopo = spottingTopography({
        flatDistance: spotSurfaceFlat.levelDistance, // Spotting distance over flat terrain (ft)
        location: 'ridgeTop',       // 'midslopeWindward', 'valleyBottom', 'midslopeLeeward', or 'ridgeTop'
        ridgeToValleyDist: 2*5280,  // Horizontal distance from ridge top to valley bottom (ft)
        ridgeToValleyElev: 3000,    // Vertical distance from ridge top to valley bottom (ft)
    })

    log('Surface spotting over topography', spotSurfaceTopo, 'ft')

    // 10.3 - Independently, we could also determine spotting distance from an burning pile
    const spotPileFlat = new SpottingBurningPile({
        downwindCoverHt: inputCanopyHeight,
        downwindOpenCanopy: (inputCanopyCover < 0.5),
        windSpeed20ft: inputWindSpeed20ft,
        flameHt: 10,                    // Burning pile flame height (ft)
    })

    log('Burning pile firebrand height', spotPileFlat.firebrandHt, 'ft')
    log('Burning pile level spotting distance', spotPileFlat.levelDistance, 'ft')

    const spotPileTopo = spottingTopography({
        flatDistance: spotPileFlat.levelDistance, // Spotting distance over flat terrain (ft)
        location: 'ridgeTop',       // 'midslopeWindward', 'valleyBottom', 'midslopeLeeward', or 'ridgeTop'
        ridgeToValleyDist: 2*5280,  // Horizontal distance from ridge top to valley bottom (ft)
        ridgeToValleyElev: 3000,    // Vertical distance from ridge top to valley bottom (ft)
    })

    log('Burning pile spotting over topography', spotPileTopo, 'ft')

    return {fuelCatalog, fuelKey, fuelModel, fuelBed, fuelIgnition, fireBehavior,
        midflameFromInput, midflameFromWsrf, midflameFromFuelCanopy,
        fireShape, fireSize, head, back, beta5, beta6, psi,
        spotSurfaceFlat, spotSurfaceTopo,
        canopyFuelIgnition, crownFire,
        results, vectors}
}

// Start a timer
const start = performance.now()
const x = example1()
const stop = performance.now()

console.log('\nFire Behavior Results')
console.table(x.results)
console.log('\nFire Behavior and Position Along Vectors')
console.table(x.vectors)
console.log(`\nexample1.js elapsed time: ${fmt(stop-start)} msec`)
