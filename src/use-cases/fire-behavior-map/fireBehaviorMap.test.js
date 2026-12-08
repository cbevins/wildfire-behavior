import { FireBehaviorMapState } from './FireBehaviorMapState.js'

import { describe, it, expect } from 'vitest'
import { parts, ppm, ppt } from '../../tests/assertions.js'
expect.extend({ parts })

describe('FbfmChart and FbfmChartState use-case', () => {
    it(`constructs initial state:`, () => {
        const state = new FireBehaviorMapState()
        expect(state.fbfm.length).toBe(256)
    })
})