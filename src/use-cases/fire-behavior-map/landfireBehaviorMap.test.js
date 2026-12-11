import { LandfireBehaviorMapState } from './LandfireBehaviorMapState.js'

import { describe, it, expect } from 'vitest'
import { parts, ppm, ppt } from '../../tests/assertions.js'
expect.extend({ parts })

function validFBFM40(landfireState, FBFM40) { landfireState.update({FBFM40}) }

describe('LandfireBehaviorMapState use-case', () => {
    it(`constructs initial state:`, () => {
        const state = new LandfireBehaviorMapState()
        expect(state.fbfm.length).toBe(256)
    })

    it('fails when update() passed a missing or non-existant FBFM40', () => {
        const state = new LandfireBehaviorMapState()
        expect(() => validFBFM40(state, -9999)).toThrow()
        expect(() => validFBFM40(state, 100)).toThrow()
        expect(() => validFBFM40(state, 101)).not.toThrow()
    })
    
    // REFACTOR to use LANDFIRE codes as params
    // it(`results agree with CORRECTED BehavePlus v5 and v6:`, () => {
    //     // BehavePlus v5 and v6 FBFM 2 correctly used live herb moisture,
    //     // but FBFM 4, 5, 7, and 10 INCORRECTLY used live stem moisture
    //     const state = new LandfireBehaviorMapState()
    //     for(let [fuelNum, bp6Ros, bp6Flame] of bp6RosFl) {
    //         let fbfm = state.update({...params, fuelNum})
    //         if (Math.abs(fbfm.fireBehavior.headingSpreadRate - bp6Ros) > 0.00001)
    //             console.log(`MISMATCH at model ${fuelNum}`)
    //         expect(fbfm.fireBehavior.headingSpreadRate).parts(bp6Ros, ppm)
    //         expect(fbfm.fireBehavior.flameLength).parts(bp6Flame, ppm)
    //     }
    // })
})