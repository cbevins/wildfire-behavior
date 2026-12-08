import { FuelModelCatalog, FuelBed, FuelIgnition, FireBehavior, FireShape } from '#lib/index.js'
import { calcBetaFromPsi, calcBetaFromTheta, calcPsiFromBeta, calcPsiFromTheta,
    calcThetaFromBeta, calcThetaFromPsi } from '#lib/index.js'
import * as Bp from './Bp6Inputs.js'
    
import { describe, it, expect } from 'vitest'
import { parts, ppb } from './assertions.js'
expect.extend({ parts })

const catalog = new FuelModelCatalog()

describe('ellipseAngles.js functions', () => {
    it(`Beta-Theta-Psi call sequence works forward and backward:`, () => {
        // Build FireEllipse from direct input parameters for FM 10:
        let fuelKey = 10
        const fuelModel = catalog.get(fuelKey)
        const fuelBed = new FuelBed({fuelModel, curedHerb: Bp.fuelCuring.curedHerb})
        // NOTE: BP v5 and v6 incorrectly apply the moistureLiveStem instead of moistureLiveHerb
        // to FBFM 2, 4, 5, 7, and 10 live herb fuels.  So, to replicate BP v5 and v6,
        // we set the FB10 moistureLiveHerb to 1.5 (same as the moistureLiveStem) and leave 124 at 0.5:
        const moistureLiveHerb = 1.5
        const fuelIgnition = new FuelIgnition({fuelBed, ...Bp.fuelMoisture, moistureLiveHerb})
        const fireBehavior = new FireBehavior({fuelIgnition, ...Bp.windSlope, ...Bp.options})
        const {headingSpreadRate, headingFromNorth, lengthWidthRatio, flameLength} = fireBehavior
        const fireShape = new FireShape({headingSpreadRate, headingFromNorth, flameLength, lengthWidthRatio})
        
        expect(fireShape.headingSpreadRate).parts(fireBehavior.headingSpreadRate)
        expect(fireShape.lengthWidthRatio).parts(3.5015680219321221, ppb)
        expect(fireShape.firelineIntensity).parts(389.95413667947145, ppb)

        for(let thetaDegFromInput = 0; thetaDegFromInput<=360; thetaDegFromInput++) {
            const betaDegFromTheta = calcBetaFromTheta(fireShape, thetaDegFromInput)
            const psiDegFromTheta = calcPsiFromTheta(fireShape, thetaDegFromInput)
            
            const betaDegFromPsi = calcBetaFromPsi(fireShape, psiDegFromTheta)
            expect(betaDegFromPsi).parts(betaDegFromTheta)
            
            const psiDegFromBeta = calcPsiFromBeta(fireShape, betaDegFromTheta)
            expect(psiDegFromBeta).parts(psiDegFromTheta)
            
            const thetaDegFromPsi = calcThetaFromPsi(fireShape, psiDegFromTheta)
            const thetaDegFromBeta = calcThetaFromBeta(fireShape, betaDegFromTheta)
            expect(thetaDegFromPsi).parts(thetaDegFromInput, ppb)
            expect(thetaDegFromBeta).parts(thetaDegFromInput, ppb)
        }

        for(let betaDegFromInput = 0; betaDegFromInput<=360; betaDegFromInput++) {
            const thetaDegFromBeta = calcThetaFromBeta(fireShape, betaDegFromInput)
            const psiDegFromBeta = calcPsiFromBeta(fireShape, betaDegFromInput)
            const psiDegFromTheta = calcPsiFromTheta(fireShape, thetaDegFromBeta)
            expect(psiDegFromBeta).parts(psiDegFromTheta, ppb)

            const betaDegFromPsi = calcBetaFromPsi(fireShape, psiDegFromTheta)
            expect(betaDegFromPsi).parts(betaDegFromInput, ppb)

            const betaDegFromTheta = calcBetaFromTheta(fireShape, thetaDegFromBeta)
            expect(betaDegFromTheta).parts(betaDegFromInput, ppb)
            
            const thetaDegFromPsi = calcThetaFromPsi(fireShape, psiDegFromBeta)
            expect(thetaDegFromBeta).parts(thetaDegFromPsi, ppb)

            const betaDegFromTheta2 = calcBetaFromTheta(fireShape, thetaDegFromPsi)
            expect(betaDegFromTheta2).parts(betaDegFromInput, ppb)
        }
    })
})
