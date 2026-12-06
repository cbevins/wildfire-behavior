/**
 * example2.js refactors example1.js by grouping input parameters into functional
 * objects used by each module, then combining them all into a single 'params' object:
 */

import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior, FireShape, FireSize, calcMidflameWsrf, calcFuelBedMidflameWsrf } from '#lib/index.js'
import { FireVectorBack, FireVectorBeta, FireVectorBeta6, FireVectorHead, FireVectorPsi } from '#lib/index.js'
import { CanopyFuelBed, CanopyFuelIgnition, ActiveCrownFireBehavior } from '#lib'
import { calcCanopyMidflameWsrf, calcCanopyFuelLoad, calcCanopyFuelHpua } from "#lib"
import { SpottingSurfaceFire, SpottingBurningPile, spottingTopography } from "#lib"
import { fmt } from '../utils.js'

// Result tables
const results = []
const vectors = []

// Start a timer
const start = performance.now()

// Combine all module inputs into a single parameters object
// export const params = {...fuelCuring, ...fuelMoisture, ...canopy, ...windSlope,
//     ...firePosition, ...fireVector, ...spotting}

//------------------------------------------------------------------------------
// 1 - Define available fuel models.

// 1.1 - Create a catalog of the 13 Anderson and 40 Scott & Burgan surface fire behavior fuel models:
const catalog = new FuelModelCatalog()

// 1.2 - Create a canopy fuel model if crown fire behavior is needed:
// (Same as step 3 for surface fuels, but no catalog fuel model or curing is needed.)
const canopyFuelBed = new CanopyFuelBed()

// 1.3 - Add any custom fuel models to the fuel catalog:

//------------------------------------------------------------------------------
// 2 - Select a surface fuel model.
// Here we use Scott and Burgan's fuel model "gs4" (number 124) for "high load, humid climate grass-shrub"
// which has all 3 dead fuel size classes, live stemwood, and curable herbs:

// The fuel model key is input:
const fuelKey = 'gs4'

const fuelModel = catalog.get(fuelKey)
log('Fuel Model Key', fuelKey, 'string')
log('Fuel Model Label', fuelModel.label, 'string')

//------------------------------------------------------------------------------
// 3 - Apply fuel model and curing conditions to create a fire simulation fuel bed.
// Seventeen of the standard fire behavior fuel models have curable herbaceous fuels.
// Here we use the "gs4" fuel mode from above with 50 percent herb curing:
const fuelBedParams = {
    fuelModel,                  // type: 'FuelModel', desc: 'Reference to a FuelModel instance'
    curedHerb: 0.5,             // type: 'quantity', units: 'fraction', desc: 'Herbaceous fuel cured portion'
}
const fuelBed = new FuelBed(fuelBedParams)
log('Fuel Bed Surf Area/Vol', fuelBed.savr, 'ft2/ft3')

//------------------------------------------------------------------------------
// 4 - Apply fuel moisture conditions to the surface and/or crown fuels
// to determine fuel ignition and fire properties under no slope or wind:

// FuelIgnition inputs
const fuelMoistureParams = {
    moistureDead1h: 0.05,       // type: 'quantity', units: 'ratio', desc: 'dead 1-h time-lag fuel moisture content',
    moistureDead10h: 0.07,      // type: 'quantity', units: 'ratio', desc: 'dead 10-h time-lag fuel moisture content',
    moistureDead100h: 0.09,     // type: 'quantity', units: 'ratio', desc: 'dead 100-h time-lag fuel moisture content',
    moistureLiveHerb: 0.5,      // type: 'quantity', units: 'ratio', desc: 'live herbaceous fuel moisture content',
    moistureLiveStem: 1.5,      // type: 'quantity', units: 'ratio', desc: 'live herbaceous fuel moisture content',
}

// 4.1 - Create a FuelIgnition processor for the surface fire:
const surfaceFuelIgnitionParams = {
    fuelBed,                    // type: 'FuelBed', desc: 'Reference to a FuelBed instance'
    ...fuelMoistureParams
}
const fuelIgnition = new FuelIgnition(surfaceFuelIgnitionParams)
log('No-wind Spread Rate', fuelIgnition.noWindSpreadRate, 'ft/min')

// 4.2 - Create a CanopyFuelIgnition processor for the crown fire (if needed)
// to apply the effects of the *same* fuel moisture contents on the crown fuels:
const canopyFuelIgnitionParams = {
    fuelBed: canopyFuelBed,         // type: 'CanopyFuelBed', desc: 'Reference to a CanopyFuelBed instance'
    ...fuelMoistureParams
}
const canopyFuelIgnition = new CanopyFuelIgnition(canopyFuelIgnitionParams)

//------------------------------------------------------------------------------
// 5 - Determine the surface fuel wind speed at *midflame* height.
// In the absence of field observations, midflame wind speed can be estimated
// using several different methods:

const windParams = {
    windSpeed20ft: 0,       // type: 'quantity', units: 'ft/min', desc: 'wind speed at 20-ft'
    windBearing: 0,         // type: 'quantity', units: 'deg', desc: 'wind heading direction in degrees clockwise from north'
    midflameWindSpeed: 0,   // type: 'quantity', units: 'ft/min', desc: 'wind speed at midflame height'
    wrsf: 1,                // type: 'quantity', units: 'fraction', desc: '20-ft to midflame wind speed reduction factor'
    canopyWrsf: 1,          // type: 'quantity', units: 'fraction', desc: '20-ft to midflame wind speed reduction factor due to canopy properties'
    fuelBedWsrf: 1          // type: 'quantity', units: 'fraction', desc: '20-ft to midflame wind speed reduction factor due to fuel bed depth'
}
const canopyParams = {
    canopyBase: 10,             // type: 'quantity', units: 'ft', desc: 'canopy base height'
    canopyHeight: 50,           // type: 'quantity', units: 'ft', desc: 'canopy height'
    canopyCover: 0.25,          // type: 'quantity', units: 'fraction', desc: 'canopy spatial coverage'
    canopyHeat: 8000,           // type: 'quantity', units: 'Btu/lb', desc: 'canopy fuel low heat of combustion'
    canopyBulkDensity: 0,       // type: 'quantity', units: 'lb/ft3', desc: 'canopy fuel bulk desnity'
    canopyFuelLoad: 0,          // type: 'quantity', units: 'lb/ft2', desc: 'canopy ovendry fuel load'
    canopyHpua: 0,              // type: 'quantity', units: 'Btu/ft2', desc: 'canopy heat per unit area'
}

let midflameMethod = 'input'    // 'input', 'fromWsrf', 'fromFuelCanopy'
// First, Midflame wind speed can be input directly:
if (midflameMethod === 'input') {
    windParams.midflameWindSpeed = 10*88
}
// Second, it can be estimated from an input wsrf and the input 20-ft wind speed
else if (midflameMethod === 'fromWrsf') {
    windParams.windSpeed20ft = 40*88
    windParams.wsrf = 0.25, // type: 'quantity', units: 'fraction', desc: '20-ft to midflame wind speed reduction factor'
    windParams.midflameWindSpeed = windParams.wsrf * windParams.windSpeed20ft
}
// Third, it can be estimated from calculated canopy and fuel bed wind speed reduction factors:
else if (midflameMethod === 'fromFuelCanopy') {
    windParams.canopyWsrf = calcCanopyMidflameWsrf({
        canopyBase: canopyParams.canopyBase,
        canopyHeight: canopyParams.canopyHeight,
        canopyCover: canopyParams.canopyCover,
    })
    // Fuel bed wind speed reduction factor is a FuelBed property:
    windParams.fuelBedWsrf = fuelBed.midflameWsrf
    // BehavePlus applies the wrsf with the greatest impact (i.e., the lesser value)
    windParams.wsrf = Math.min(windParams.fuelBedWsrf, windParams.canopyWrsf)
    // ANd then calculated the midflame wind speed:
    windParams.midflameWindSpeed = windParams.wsrf * windParams.windSpeed20ft
}

log('Canopy Reduction Factor', windParams.canopyWsrf, 'ratio')
log('Fuel Bed Reduction Factor', windParams.fuelBedWsrf, 'ratio')
log('Wind Speed Reduction Factor', windParams.wsrf, 'ratio')
log('Wind Speed at 20-ft', windParams.windSpeed20ft, 'ft/min')
log('Wind Speed at Midflame', windParams.midflameWindSpeed, 'ft/min')

//------------------------------------------------------------------------------
// 6 - Apply wind and slope effects to the surface and crown ignition properties
// to determine maximum spread rate, intensity, and direction of maximum spread:

const slopeParams = {
    slopeRatio: 0.25,       // type: 'quantity', units: 'ratio', desc: 'slope steepness (vertical rise / horizonatl reach)'
    aspect: 180,            // type: 'quantity', units: 'deg', desc: 'down-slope direction in degrees clockwise from north'
}

const fireBehaviorParams = {
    fuelIgnition,           // type: 'FuelIgnition', desc: 'Reference to a FuelIgnition instance'
    midflameWindSpeed: windParams.midflameWindSpeed,
    windBearing: windParams.windBearing,
    slopeRatio: slopeParams.slopeRatio,
    aspect: slopeParams.aspect,
    limitWindSpeedFactor: true,         // type: 'bool', desc: "If TRUE, Rothermel's limit on effective wind speed is applied"
    limitSpreadRateToWindSpeed: true,   // type: 'bool', desc: "If TRUE, then Andrew's limit of fire spread rate to effective wind speed is applied"
}

// 6.1 - Create a FireBehavior processor for the surface fire:
const fireBehavior = new FireBehavior(fireBehaviorParams)

log('Heading Spread Rate', fireBehavior.headingSpreadRate, 'ft/min')
log('Heading Direction', fireBehavior.headingFromNorth, 'Deg from North')
log('Flame length', fireBehavior.flameLength, 'ft')
log('Length-to-Width Ratio', fireBehavior.lengthWidthRatio, 'ratio')

// 6.2 - Create a FireBehavior processor for the crown fire (if needed):

// 6.2.1 - Determine canopy fuel load from canopyBulkDensity and canopyLength
// Canopy fuel load can be input or estimated
let canopyFuelLoadMethod = 'input'
if (canopyFuelLoadMethod === 'input') {
    canopyParams.canopyFuelLoad = 0
}
else if (canopyFuelLoadMethod === 'estimated') {
    canopyParams.canopyFuelLoad = calcCanopyFuelLoad({
        canopyLength: canopyParams.canopyHeight - canopyParams.canopyBase,
        canopyBulkDensity: canopyParams.canopyBulkDensity})
}

// 6.2.2 - Determine canopy fuel heat per unit area from canopyFuelLoad and canopyFuelHpua
const canopyFuelHpua = calcCanopyFuelHpua({
    canopyFuelLoad: canopyParams.canopyFuelLoad,
    canopyFuelHeat: canopyParams.canopyFuelHeat})

// 6.2.3 - Create an ActiveCrownFireBehavior processor to determine crown fire
// spread rate, flame length, and type (plume-dominated or wind-driven)
// (Note: wind speed is *at 20-ft* and no slope steepness or aspect are required)
const crownFireParams = {
    canopyFuelIgnition,                             // CanopyFuelIgnition reference from step 4.2
    windSpeed20ft: windParams.windSpeed20ft,        // wind speed at 20-ft (ft/min)
    canopyFuelHpua: canopyParams.canopyFuelHpua,    // canopy fuel heat per unit area (Btu/ft2)
    surfaceFuelHpua: fireBehavior.heatPerUnitArea,  // surface fire HPUA (Btu/ft2)
}
const crownFire = new ActiveCrownFireBehavior(crownFireParams)

log('Crown Fire Spread Rate', crownFire.headingSpreadRate, 'ft/min')
log('Crown Fire Flame Length', crownFire.flameLength, 'ft')
log('Crown Fire Power Fire/Wind', crownFire.powerRatio, 'ratio')

//------------------------------------------------------------------------------
// 7 - Determine surface fire's elliptical shape and expansion rates.
// Here we use the FireBehavior results from step 6.1,
// but actual field observation values could be used as well:

let fireShapeParams = {}
let fireEllipseMethod = 'linked'
if (fireEllipseMethod === 'linked') {
    fireShapeParams = {
        headingSpreadRate: fireBehavior.headingSpreadrate,
        headingFromNorth: fireBehavior.headingFromNorth,
        lengthWidthRatio: fireBehavior.lengthWidthRatio,
        flameLength: fireBehavior.flameLength,
    }
} else if (fireEllipseMethod === 'standalone') {
    fireShapeParams = {
        headingSpreadRate: fireBehavior.headingSpreadrate,
        headingFromNorth: fireBehavior.headingFromNorth,
        lengthWidthRatio: fireBehavior.lengthWidthRatio,
        flameLength: fireBehavior.flameLength,
    }
}
const fireShape = new FireShape(fireShapeParams)

log('Backing Spread Rate', fireShape.backingSpreadRate, 'ft/min')

//------------------------------------------------------------------------------
// 8 - Determine surface fire ellipse size and perimeter at some time after ignition:

// FireSize inputs
const fireSizeParams = {
    fireShape,
    elapsedTime: 60,    // time since ignition (min)
    ignEast:0,
    ignNorth:0,
    ignX:0,             // no need to change
    ignY:0              // no need to change
}
const fireSize = new FireSize(fireSizeParams)

log('Fire Area', fireSize.area, 'ft2')
log('Fire Perimeter', fireSize.perimeter, 'ft')
log('Fire Length', fireSize.length, 'ft')
log('Fire Width', fireSize.width, 'ft')

//------------------------------------------------------------------------------
// 9 - Determine the fire ellipse spread rate, distance, intensity and position
// along various fire vectors:

// FireVector* inputs
const fireVectorParams = {
    fireSize,
    betaFromHead: 45,
    psiFromHead: 45,
    calcFlameLength: true,
}

// 9.1 - Fire vectors at the ellipse head and back:
const head = new FireVectorHead(fireVectorParams)
const back = new FireVectorBack(fireVectorParams)

logVector('Heading Vector', head)
logVector('Backing Vector', back)

// 9.2 - Fire vectors from the *ignition point* at some angle clockwise (beta)
// from the fire ellipse head:
const beta5 = new FireVectorBeta(fireVectorParams)
const beta6 = new FireVectorBeta6(fireVectorParams)

logVector('Beta (v5) at 45-deg', beta5)
logVector('Beta (v6) at 45-deg', beta6)

// 9.3 - Fire vector from a *fire front* at some angle clockwise (psi)
// from the wind bearing (or the fire ellipse heading):
const psi = new FireVectorPsi(fireVectorParams)

logVector('Psi at 45-deg from wind', psi)

//------------------------------------------------------------------------------
// 10 - Determine surface fire spotting distance

// Spotting distance inputs
export const spottingParams = {
    downwindCoverHt: canopyParams.canopyHeight,   // Downwind tree/vegetation cover height (ft).
    downwindOpenCanopy: false,  // TRUE if downwind canopy is open, FALSE if downwind canopy is closed
    flameHt: 10,                // flame height from a *burning pile* (ft)
}
const topoParams = {
    location: 'ridgeTop',       // 'midslopeWindward', 'valleyBottom', 'midslopeLeeward', or 'ridgeTop'
    ridgeToValleyDist: 2*5280,  // horizontal distance from ridge top to valley bottom (ft)
    ridgeToValleyElev: 3000,    // vertical distance from ridge top to valley bottom (ft)
}

// 10.1 - First determine spotting distance over flat terrain:
// const spotSurfaceFlat = new SpottingSurfaceFire(params)
const spotSurfaceFlat = new SpottingSurfaceFire({
    downwindCoverHt: canopyParams.canopyHeight,  // Downwind tree/vegetation cover height (ft).
    downwindOpenCanopy: false,      // TRUE if downwind canopy is open, FALSE if downwind canopy is closed
    windSpeed20ft: windParams.windSpeed20ft,                  // Wind speed at 20 ft (ft/min).
    flameLength: fireBehavior.flameLength // Surface fire flame length (ft)
})

const spotSurfaceTopo = spottingTopography({flatDistance: spotSurfaceFlat.levelDistance, ...topoParams})

log('Surface firebrand height', spotSurfaceFlat.firebrandHt, 'ft')
log('Surface spotting distance', spotSurfaceFlat.levelDistance, 'ft')
log('Surface spotting over topography', spotSurfaceTopo, 'ft')

// 10.3 - Independently, we could also determine spotting distance from an burning pile
const spotPileFlat = new SpottingBurningPile(spottingParams)
const spotPileTopo = spottingTopography({flatDistance: spotPileFlat.levelDistance, ...topoParams})

log('Burning pile firebrand height', spotPileFlat.firebrandHt, 'ft')
log('Burning pile level spotting distance', spotPileFlat.levelDistance, 'ft')
log('Burning pile spotting over topography', spotPileTopo, 'ft')

const stop = performance.now()
console.log('\nFire Behavior Results')
console.table(results)
console.log('\nFire Behavior and Position Along Vectors')
console.table(vectors)
console.log(`simple2.js elapsed time: ${fmt(stop-start)} msec`)

// Utility output functions
function log(property, value, units) {
    results.push({property, value: value, units})
}
function logVector(label, vector) {
    let {spreadRate, bearing, angleFromHead, distance, flameLength, east, north} = vector
    vectors.push({label, angleFromHead: fmt(angleFromHead), bearing: fmt(bearing), spreadRate: fmt(spreadRate),
        distance: fmt(distance), flameLength: flameLength, east: fmt(east), north: fmt(north)})
}
