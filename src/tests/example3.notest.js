import { describe, it, expect } from 'vitest'
import { parts, ppb, ppt, ppm } from './assertions.js'
expect.extend({ parts })

import { SimpleState } from '../use-cases/all-modules-sequence/SimpleState.js'
import { params } from '../use-cases/all-modules-sequence/example2.js'

const state = new SimpleState(params)
const {fuelModel, fuelBed, fuelIgnition, canopyWsrf, fuelBedWsrf,
    fireBehavior, crownFireBehavior:crownFire, fireShape, fireSize,
    headVector, backVector, beta5Vector, beta6Vector, psiVector,
    spotSurfaceFlat, spotSurfaceTopo, spotPileFlat, spotPileTopo,
} = state


describe('User case example2.js results same as BehavePlus v5 and v6', () => {
    it('FuelBed results', () => {
        expect(fuelBed.depth).parts(2.1, ppb)
        expect(fuelBed.savr).parts(1631.128734, ppb)
        expect(fuelBed.bulkDensity).parts(0.2798548, ppm)
        expect(fuelBed.packingRatio).parts(0.008745, ppt)
        expect(fuelBed.dead.ovendryLoad).parts(0.1836547, ppm)
        expect(fuelBed.live.ovendryLoad).parts(0.4040404, ppm)
    })
    it('Midflame wind speed results', () => {
        // These are only claculated if midflame wind speed is estimated
        // expect(canopyWsrf).parts(0.1721535, ppm)
        expect(canopyWsrf).parts(1, ppm)
        expect(fuelBedWsrf).parts(1, ppm)
        // expect(fuelBedWsrf).parts(0.4225236169597915, ppm)

        expect(params.wsrf).parts(0.1721535, ppm)
        expect(params.midflameWindSpeed).parts(605.980572, ppm)
    })
    it('Fire behavior results', () => {
        expect(fireBehavior.headingSpreadRate).parts(12.849584, ppm)
        expect(fireBehavior.heatPerUnitArea).parts(1362.683306, ppm)
        expect(fireBehavior.firelineIntensity).parts(291.831896, ppm)
        expect(fireBehavior.flameLength).parts(6.125952, ppm)
        expect(fireBehavior.reactionIntensity).parts(5788.3122228, ppm)
        expect(fireBehavior.headingFromNorth).parts(86, ppt)
    })
    it('Fire size results', () => {
        expect(fireSize.backingDistance).parts(27.876477, ppm)
        expect(fireSize.headingDistance).parts(770.975046, ppm)
        expect(fireSize.hDistance).parts(146.601734, ppm)
        expect(fireSize.length).parts(798.851523, ppm)
        expect(fireSize.width).parts(293.203468, ppm)
        expect(fireSize.acres).parts(4.223156, ppm)
        expect(fireSize.perimeter).parts(27.4 * 66, ppt)
    })
    it('Crown fire results', () => {
        // expect(params.canopyFuelLoad).parts(0.8, ppm)  // BP6 value
        expect(crownFire.heatPerUnitArea).parts(7762.683306, ppm)   // BP6 value
        expect(crownFire.heatPerUnitArea).parts(7762.683305776767)  // this value
        expect(fireBehavior.heatPerUnitArea).parts(1362.683306, ppm) // BP6 value
        expect(crownFire.headingSpreadRate).parts(435.767974674323, ppb)
        expect(crownFire.firelineIntensity).parts(56378.81303660871, ppb)
        expect(crownFire.flameLength).parts(294.06315638940436, ppb)
        expect(crownFire.powerOfFire).parts(437.04506229929234, ppb)
        expect(crownFire.powerOfWind).parts(143.9770401707434, ppb)
        expect(crownFire.powerRatio).parts(3.0355191479210677, ppb)
    })
    it('Surface fire ellipse vector results', () => {
        expect(headVector.spreadRate).parts(12.849584098887162, ppb)
        expect(backVector.spreadRate).parts(0.4646079545918958, ppb)
        expect(beta5Vector.spreadRate).parts(2.6203305920807893, ppb)
        expect(beta6Vector.spreadRate).parts(2.6203305920807893, ppb)
        expect(psiVector.spreadRate).parts(9.393077107253966, ppb)
        expect(headVector.flameLength).parts(6.125951887823439, ppb)
        expect(backVector.flameLength).parts(1.3302842945801285, ppb)
        expect(beta5Vector.flameLength).parts(2.948006311665555, ppb)
        expect(beta6Vector.flameLength).parts(2.06576053118997, ppb)
        expect(psiVector.flameLength).parts(5.30366686324129, ppb)
    })
    it('Surface fire spotting distance results', () => {
        // inputs
        expect(params.windSpeed20ft).toBe(40*88)
        expect(params.canopyHeight).toBe(50)
        expect(fireBehavior.flameLength).parts(6.125952, ppm)
        // outputs
        expect(spotSurfaceFlat.firebrandHt).parts(73.187753, ppm)  // BP6 value
        expect(spotSurfaceFlat.adjustedDownwindCoverHt).parts(50, ppb)
        expect(spotSurfaceFlat.driftDistance).parts(928.052641, ppb)  // BP6 value
        expect(spotSurfaceFlat.levelDistance).parts(1563.351003, ppm)  // BP6 value
        expect(spotSurfaceTopo).parts(2169.960676702202)
    })
    it('Burning pile spotting distance results', () => {
        // confirm inputs
        expect(params.windSpeed20ft).toBe(40*88)
        expect(params.canopyHeight).toBe(50)
        // outputs
        expect(spotPileFlat.firebrandHt).parts(122, ppm)  // BP6 value
        expect(spotPileFlat.adjustedDownwindCoverHt).parts(50, ppb)
        expect(spotPileFlat.levelDistance).parts(1135.180940, ppm)  // BP6 value
        expect(spotPileTopo).parts(1596.088333, ppm)  // BP6 value
    })
})