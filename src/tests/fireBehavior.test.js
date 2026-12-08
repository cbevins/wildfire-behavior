// @ts-nocheck
import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior, FireBehaviorParams, FireBehaviorProps, PropDocs } from '#lib/index.js'
import * as Bp from './Bp6Inputs.js'

import { describe, it, expect } from 'vitest'
import { parts, ppb, ppm } from './assertions.js'
expect.extend({ parts })

const catalog = new FuelModelCatalog()

describe('FireBehavior Class', () => {
    it('creates a zero-initialized class with zero updates', () => {
        const fuelIgnition = new FireBehavior()
        expect(fuelIgnition.updates).toBe(0)
    })

    it('Fuel Model 10 FireBehavior properties match BehavePlus v5 and v6 beta:', () => {
        const fuelModel = catalog.get(10)
        const fuelBed = new FuelBed({fuelModel, curedHerb: Bp.fuelCuring.curedHerb})
        // NOTE: BP v5 and v6 incorrectly apply the moistureLiveStem instead of moistureLiveHerb
        // to FBFM 2, 4, 5, 7, and 10 live herb fuels.  So, to replicate BP v5 and v6,
        // we set the FB10 moistureLiveHerb to 1.5 (same as the moistureLiveStem)
        const fuelIgnition = new FuelIgnition({fuelBed, ...Bp.fuelMoisture, moistureLiveHerb: 1.5})
        const fireBehavior = new FireBehavior({fuelIgnition, ...Bp.windSlope, ...Bp.options})

        expect(fuelIgnition.updates).toBe(1)
        expect(fireBehavior.xComponent).parts(0.75673013692577218, ppm)
        expect(fireBehavior.yComponent).parts(17.856644527335789, ppb)

        expect(fireBehavior.headingSpreadRate).parts(18.551680325448835, ppb)
        expect(fireBehavior.residenceTime).parts(0.21764611427384198, ppb)
        expect(fireBehavior.headingFromUpslope).parts(87.573367385837855, ppb)
        expect(fireBehavior.headingFromNorth).parts(87.573367385837855, ppb)
        expect(fireBehavior.firelineIntensity).parts(389.95413667947145, ppb)
        expect(fireBehavior.flameLength).parts(6.9996889013229229, ppb)
        expect(fireBehavior.heatPerUnitArea).parts(1261.1929372603729, ppb)
        expect(fireBehavior.effWindSpeedLimit).parts(5215.2258602062057, ppb)
        expect(fireBehavior.effWindFactor).parts(26.321715915373524, ppb)
        expect(fireBehavior.effWindSpeed).parts(880.55194372010692, ppb)
        expect(fireBehavior.lengthWidthRatio).parts(3.5015680219321221, ppb)
        expect(fireBehavior.scorchHeight(95)).parts(39.580182, ppm)
    })

    it('Fuel Model 124 FireBehavior properties match BehavePlus v5 and v6 beta:', () => {
        const fuelModel = catalog.get(124)
        const fuelBed = new FuelBed({fuelModel, curedHerb: Bp.fuelCuring.curedHerb})
        const fuelIgnition = new FuelIgnition({fuelBed, ...Bp.fuelMoisture})
        const fireBehavior = new FireBehavior({fuelIgnition, ...Bp.windSlope, ...Bp.options})

        expect(fireBehavior.xComponent).parts(1.9584486126230398, ppm)
        expect(fireBehavior.yComponent).parts(46.996312501163828, ppb)

        expect(fireBehavior.headingSpreadRate).parts(48.47042599399056, ppb)
        expect(fireBehavior.residenceTime).parts( 0.23541979977677915, ppb)
        expect(fireBehavior.headingFromUpslope).parts(87.613728665173383, ppb)
        expect(fireBehavior.headingFromNorth).parts(87.613728665173383, ppb)
        expect(fireBehavior.firelineIntensity).parts(2467.928645, ppb)
        expect(fireBehavior.flameLength).parts(16.35631663, ppb)
        expect(fireBehavior.heatPerUnitArea).parts(12976.692888496578 * 0.23541979977677915, ppb)
        expect(fireBehavior.effWindSpeedLimit).parts(11679.02359964692, ppb)
        expect(fireBehavior.effWindFactor).parts(32.816782854703028, ppb)
        expect(fireBehavior.effWindSpeed).parts(880.5568433322004, ppb)
        expect(fireBehavior.lengthWidthRatio).parts(3.501581941, ppb)
        expect(fireBehavior.scorchHeight(95)).parts(215.682771, ppm)
    })
    
    it('has fully documented input parameters and state properties', () => {
        // Each FuelBed param and prop must be in vardoc
        const dash = '\n**********************************************\n'
        const propDocs = new PropDocs()
        for (let {key, type} of FireBehaviorProps) {
            const ok = propDocs.has(type)
            if (!ok)
                console.log(`${dash}*** FireBehaviorProp key '${key}' has type '${type}' undefined by WildfirePropDocsData${dash}`)
            expect(ok).toBe(true)
        }
        for (let {key, type} of FireBehaviorParams) {
            const ok = propDocs.has(type)
            if (!ok)
                console.log(`${dash}*** FireBehaviorParams key '${key}' has type '${type}' undefined by WildfirePropDocsData${dash}`)
            expect(ok).toBe(true)
        }
    })
})
