/**
 * example3.js hides the details of exaple1.js and example2.js inside a separate
 * SimpleState state machine class (defined in SimpleState.js).
 * 
 * A client (i.e., this file) only has to modify the params object properties
 * and call simpleState.update(params) to generate new results.
 * 
 * SimpleState instantiates all the wildfire simulation modules during construction.
 * All inputs are specified in a single params object; here we use the *bp6Params*
 * object as a template. Iterating is a matter of updating one or more *params*
 * object properties, then calling simpleState.update(params).
 * 
 * This is not optimized in any manner in that all modules are updated with each
 * update() call. But it is still suitable for producing results in cases where
 * the input params are (semi-) random or unpredictable.  One such use-case is
 * producing fire behavior maps (ala FlamMap) from LANDFIRE fuel model, slope,
 * and aspect geotiffs and local wind and fuel moisture inputs.
 */

import { SimpleState } from './SimpleState.js'
import { fmt } from '../utils.js'
import { bp6Params } from '../exampleParams.js'
import { params as params3 } from './example2.js'

export function runSimpleState(params={}) {
    const start = performance.now()
    const state = new SimpleState(params)
    const stop = performance.now()
    console.log(`example3.js (SimpleState) elapsed time: ${fmt(stop-start)} msec`)
    return state
}

export function display(state) {
    // Utility output functions
    function log(property, value, units) {
        results.push({property, value: value, units})
    }
    function logVector(label, vector) {
        let {spreadRate, bearing, angleFromHead, distance, flameLength, east, north} = vector
        vectors.push({label, angleFromHead: fmt(angleFromHead), bearing: fmt(bearing), spreadRate: fmt(spreadRate),
            distance: fmt(distance), flameLength: flameLength, east: fmt(east), north: fmt(north)})
    }

    const results = []
    const vectors = []
    const {params, fuelModel, fuelBed, fuelIgnition, canopyWsrf, fuelBedWsrf,
        fireBehavior, crownFireBehavior, fireShape, fireSize,
        headVector, backVector, beta5Vector, beta6Vector, psiVector,
        spotSurfaceFlat, spotSurfaceTopo, spotPileFlat, spotPileTopo,
    } = state

    log('Fuel Model Key', params.fuelKey, 'string')
    log('Fuel Model Label', fuelModel.label, 'string')
    log('Fuel Bed Surf Area/Vol', fuelBed.savr, 'ft2/ft3')
    log('No-wind Spread Rate', fuelIgnition.noWindSpreadRate, 'ft/min')
    log('Canopy Reduction Factor', canopyWsrf, 'ratio')
    log('Fuel Bed Reduction Factor', fuelBedWsrf, 'ratio')
    log('Wind Speed Reduction Factor', params.wsrf, 'ratio')
    log('Wind Speed at 20-ft', params.windSpeed20ft, 'ft/min')
    log('Wind Speed at Midflame', params.midflameWindSpeed, 'ft/min')
    log('Heading Spread Rate', fireBehavior.headingSpreadRate, 'ft/min')
    log('Heading Direction', fireBehavior.headingFromNorth, 'Deg from North')
    log('Flame length', fireBehavior.flameLength, 'ft')
    log('Length-to-Width Ratio', fireBehavior.lengthWidthRatio, 'ratio')
    log('Crown Fire Spread Rate', crownFireBehavior.headingSpreadRate, 'ft/min')
    log('Crown Fire Flame Length', crownFireBehavior.flameLength, 'ft')
    log('Crown Fire Power Fire/Wind', crownFireBehavior.powerRatio, 'ratio')
    log('Backing Spread Rate', fireShape.backingSpreadRate, 'ft/min')
    log('Fire Area', fireSize.area, 'ft2')
    log('Fire Perimeter', fireSize.perimeter, 'ft')
    log('Fire Length', fireSize.length, 'ft')
    log('Fire Width', fireSize.width, 'ft')
    logVector('Heading Vector', headVector)
    logVector('Backing Vector', backVector)
    logVector('Beta (v5) at 45-deg', beta5Vector)
    logVector('Beta (v6) at 45-deg', beta6Vector)
    logVector('Psi at 45-deg from wind', psiVector)
    log('Surface firebrand height', spotSurfaceFlat.firebrandHt, 'ft')
    log('Surface spotting distance', spotSurfaceFlat.levelDistance, 'ft')
    log('Surface spotting over topography', spotSurfaceTopo, 'ft')
    log('Burning pile firebrand height', spotPileFlat.firebrandHt, 'ft')
    log('Burning pile level spotting distance', spotPileFlat.levelDistance, 'ft')
    log('Burning pile spotting over topography', spotPileTopo, 'ft')
}

// Uncomment the line below to run this script
const state = runSimpleState(params3) 
display(state)
