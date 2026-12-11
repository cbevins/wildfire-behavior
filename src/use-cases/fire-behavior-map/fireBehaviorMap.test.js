import { FireBehaviorMapState } from './FireBehaviorMapState.js'
import { bp6RosFl } from '../../tests/bp6RosFl.js'

import { describe, it, expect } from 'vitest'
import { parts, ppm } from '../../tests/assertions.js'
expect.extend({ parts })

const params = {
    fuelNum: 124,
    curedHerb: 0.778,
    moistureDead1h: 0.05,
    moistureDead10h: 0.07,
    moistureDead100h: 0.09,
    moistureLiveHerb: 0.5,
    moistureLiveStem: 1.5,
    midflameWindSpeed: 10*88,
    windBearing: 0,
    slopeRatio: 0.25,
    aspect: 180,
}

describe('FireBehaviorMapState use-case', () => {
    it(`constructs initial state:`, () => {
        const state = new FireBehaviorMapState()
        expect(state.fbfm.length).toBe(256)
    })

    it(`results agree with CORRECTED BehavePlus v5 and v6:`, () => {
        // BehavePlus v5 and v6 FBFM 2 correctly used live herb moisture,
        // but FBFM 4, 5, 7, and 10 INCORRECTLY used live stem moisture
        const state = new FireBehaviorMapState()
        for(let [fuelNum, bp6Ros, bp6Flame] of bp6RosFl) {
            let fbfm = state.update({...params, fuelNum})
            if (Math.abs(fbfm.fireBehavior.headingSpreadRate - bp6Ros) > 0.00001)
                console.log(`MISMATCH at model ${fuelNum}`)
            expect(fbfm.fireBehavior.headingSpreadRate).parts(bp6Ros, ppm)
            expect(fbfm.fireBehavior.flameLength).parts(bp6Flame, ppm)
        }
    })
})
