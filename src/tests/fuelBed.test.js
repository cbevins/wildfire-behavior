import { FuelModelCatalog, FuelBed, FuelBedParams, FuelBedProps, FuelBedLifeProps, PropDocs } from '#lib/index.js'
import * as Bp from './Bp6Inputs.js'

import { describe, it, expect } from 'vitest'
import { parts, ppb } from './assertions.js'
expect.extend({ parts })

// Functions meant to *throw* an Error
function fuelCuringNotAnObject() { new FuelBed(gr1, 0.5) }
function fuelCuringUnknownKey() { new FuelBed(gr1, {unknown: 0}) }

const catalog = new FuelModelCatalog()
const gr1 = catalog.get('gr1')

describe('FuelBed Class', () => {
    it('creates a zero-initialized class with zero updates', () => {
        const bed = new FuelBed()
        expect(bed.updates).toBe(0)
        expect(bed.isBurnable).toBe(false)
        expect(bed.isCurable).toBe(false)

        bed.update({fuelModel: gr1, curedHerb: 0})
        expect(bed.updates).toBe(1)
        expect(bed.isBurnable).toBe(true)
        expect(bed.isCurable).toBe(true)
    })

    it('inherits correct fuel model data', () => {
        const bed = new FuelBed({fuelModel: gr1, curedHerb: 0})
        expect(bed.fuelModel.number).toBe(101)
        expect(bed.fuelModel.code).toBe('gr1')
        expect(bed.isBurnable).toBe(true)
        expect(bed.isCurable).toBe(true)
    })

    it('fails when fuelCuring is not an object', () => {
        expect(() => fuelCuringNotAnObject()).toThrow()
    })

    it('fails when fuel particle curing key is not in the fuelCuring object', () => {
        expect(() => fuelCuringUnknownKey()).toThrow()
    })

    it('apportions curable fuels between live and dead categories', () => {
        let bed = new FuelBed({fuelModel: gr1, curedHerb: 0})
        expect(bed.updates).toBe(1)
        expect(bed.dead.ovendryLoad).toBe(gr1.particles[0].ovendryLoad)
        expect(bed.live.ovendryLoad).toBe(gr1.particles[1].ovendryLoad)
        expect(bed.isBurnable).toBe(true)
        expect(bed.isCurable).toBe(true)

        bed.update({fuelModel: gr1, curedHerb: 0.5})
        expect(bed.updates).toBe(2)
        expect(bed.dead.ovendryLoad).toBe(gr1.particles[0].ovendryLoad + gr1.particles[1].ovendryLoad/2)
        expect(bed.live.ovendryLoad).toBe(gr1.particles[1].ovendryLoad/2)
        expect(bed.isBurnable).toBe(true)
        expect(bed.isCurable).toBe(true)

        bed.update({fuelModel: gr1, curedHerb: 1})
        expect(bed.updates).toBe(3)
        expect(bed.dead.ovendryLoad).toBe(gr1.particles[0].ovendryLoad + gr1.particles[1].ovendryLoad)
        expect(bed.live.ovendryLoad).toBe(0)
        expect(bed.isBurnable).toBe(true)
        expect(bed.isCurable).toBe(true)
    })
    
    it('Non-burnable fuel beds have no load and are not curable:', () => {
        const fuelModel = catalog.get(98)
        const bed = new FuelBed({fuelModel, curedHerb: 0.5})
        expect(bed.updates).toBe(1)
        expect(bed.dead.ovendryLoad).toBe(0)
        expect(bed.live.ovendryLoad).toBe(0)
        expect(bed.isBurnable).toBe(false)
        expect(bed.isCurable).toBe(false)
    })
    
    it('Fuel Model 10 FuelBed properties match BehavePlus v5 and v6 beta:', () => {
        const fuelModel = catalog.get(10)
        const fuelBed = new FuelBed({fuelModel, curedHerb: Bp.fuelCuring.curedHerb})
        
        expect(fuelBed.bulkDensity).parts(0.552, ppb)
        expect(fuelBed.depth).parts(1, ppb)
        expect(fuelBed.liveMextFactor).parts(6.908948234294801, ppb)
        expect(fuelBed.ovendryLoad).parts(0.552, ppb)
        expect(fuelBed.packingRatio).parts(0.01725, ppb)
        expect(fuelBed.packingRatioOpt).parts(0.0073478593798598172, ppb)
        expect(fuelBed.packingRatioFraction).parts(2.3476224990480286, ppb)
        expect(fuelBed.propagatingFluxRatio).parts(0.048317062998571636, ppb)
        expect(fuelBed.reactionVelocityExp).parts(0.35878365060452616, ppb)
        expect(fuelBed.reactionVelocityMax).parts(15.13331887756658, ppb)
        expect(fuelBed.reactionVelocityOpt).parts(12.674359628667819, ppb)
        expect(fuelBed.savr).parts(1764.3319812126388, ppb)
        expect(fuelBed.savr15).parts(74108.915800396862, ppb)
        expect(fuelBed.surfaceArea).parts(13.4665, ppb)

        expect(fuelBed.dead.fineFuelLoad).parts(0.15704963842638839, ppb)
        expect(fuelBed.dead.heat).parts(8000.0, ppb)
        expect(fuelBed.dead.mext).parts(0.25, ppb)
        expect(fuelBed.dead.mineralDamping).parts(0.41739692790939131, ppb)
        expect(fuelBed.dead.netLoad).parts((1 - 0.0555) *0.13859233668341708, ppb)
        expect(fuelBed.dead.ovendryLoad).parts(0.46, ppb)
        expect(fuelBed.dead.reactionIntensityDry).parts(5539.9575948899355, ppb)
        expect(fuelBed.dead.savr).parts(1888.8602386934672, ppb)
        expect(fuelBed.dead.surfaceArea).parts(9.154, ppb)

        expect(fuelBed.live.heat).parts(8000, ppb)
        expect(fuelBed.live.mineralDamping).parts(0.41739692790939131, ppb)
        expect(fuelBed.live.netLoad).parts((1 - 0.0555) * 0.092, ppb)
        expect(fuelBed.live.ovendryLoad).parts(0.092, ppb)
        expect(fuelBed.live.reactionIntensityDry).parts(3677.5200629895871, ppb)
        expect(fuelBed.live.savr).parts(1500, ppb)

        expect(fuelBed.midflameWsrf).parts(0.36210426360602416, ppb)
    })
    
    it('Fuel Model 124 FuelBed properties match BehavePlus v5 and v6 beta:', () => {
        const fuelModel = catalog.get(124)
        const fuelBed = new FuelBed({fuelModel, curedHerb: Bp.fuelCuring.curedHerb})

        expect(fuelBed.surfaceArea).parts(29.062930440771346, ppb)
        expect(fuelBed.savr).parts(1631.1287341340956, ppb)
        expect(fuelBed.bulkDensity).parts(0.27985482530937067, ppb)

        expect(fuelBed.liveMextFactor).parts(2.1558023634049093, ppb)
        expect(fuelBed.packingRatio).parts(0.0087454632909178334, ppb)
        expect(fuelBed.packingRatioOpt).parts(0.0078357185983373434, ppb)
        expect(fuelBed.packingRatioFraction).parts(1.11610226696675, ppb)
        expect(fuelBed.propagatingFluxRatio).parts(0.035258653482453904, ppb)
        expect(fuelBed.reactionVelocityExp).parts( 0.38177694461561407, ppb)
        expect(fuelBed.reactionVelocityMax).parts(14.944549319976806, ppb)
        expect(fuelBed.reactionVelocityOpt).parts(14.908876941781589, ppb)

        expect(fuelBed.dead.mineralDamping).parts(0.41739692790939131, ppb)
        expect(fuelBed.dead.netLoad).parts((1 - 0.0555) * 0.20777819078484744, ppb)
        expect(fuelBed.dead.reactionIntensityDry).parts(9769.8093293148086, ppb)
        expect(fuelBed.dead.savr).parts(1682.0151742581315, ppb)
        expect(fuelBed.dead.surfaceArea).parts(11.030790863177224, ppb)

        expect(fuelBed.live.mineralDamping).parts(0.41739692790939131, ppb)
        expect(fuelBed.live.netLoad).parts((1 - 0.0555) * 0.36064279155188239, ppb)
        expect(fuelBed.live.reactionIntensityDry).parts(16957.560830348066, ppb)
        expect(fuelBed.live.savr).parts(1600, ppb)
    })

    it('FuelBed moistureClasses are correct:', () => {
        let fuelModel, fuelBed

        // FuelModel 101 'gr1' has dead1h and curableHerb
        fuelModel = catalog.get(101)
        fuelBed = new FuelBed({fuelModel, curedHerb: 0})
        expect(fuelBed.moistureClasses.size).toBe(2)
        expect([...fuelBed.moistureClasses]).toContain('moistureDead1h')
        expect([...fuelBed.moistureClasses]).toContain('moistureLiveHerb')

        fuelBed.update({fuelModel, curedHerb: 0.5})
        expect(fuelBed.moistureClasses.size).toBe(2)
        expect([...fuelBed.moistureClasses]).toContain('moistureDead1h')
        expect([...fuelBed.moistureClasses]).toContain('moistureLiveHerb')

        fuelBed.update({fuelModel, curedHerb: 1})
        expect(fuelBed.moistureClasses.size).toBe(1)
        expect([...fuelBed.moistureClasses]).toContain('moistureDead1h')
        expect([...fuelBed.moistureClasses]).not.toContain('moistureLiveHerb')

        // FuelModel 1 'gr1' has just dead1h
        fuelModel = catalog.get(1)
        fuelBed = new FuelBed({fuelModel, curedHerb: 0})
        expect(fuelBed.moistureClasses.size).toBe(1)
        expect([...fuelBed.moistureClasses]).toContain('moistureDead1h')
        expect([...fuelBed.moistureClasses]).not.toContain('moistureLiveHerb')

        // FuelModel 99 'nb9' has no fuels
        fuelModel = catalog.get(99)
        fuelBed = new FuelBed({fuelModel, curedHerb: 0})
        expect(fuelBed.moistureClasses.size).toBe(0)

        // FuelModel 163 'tu3' has all 5 fuels
        fuelModel = catalog.get(163)
        fuelBed = new FuelBed({fuelModel, curedHerb: 0})
        expect(fuelBed.moistureClasses.size).toBe(5)
        expect([...fuelBed.moistureClasses]).toContain('moistureDead1h')
        expect([...fuelBed.moistureClasses]).toContain('moistureDead10h')
        expect([...fuelBed.moistureClasses]).toContain('moistureDead100h')
        expect([...fuelBed.moistureClasses]).toContain('moistureLiveHerb')
        expect([...fuelBed.moistureClasses]).toContain('moistureLiveStem')

        fuelBed = new FuelBed({fuelModel, curedHerb: 1})
        expect(fuelBed.moistureClasses.size).toBe(4)
        expect(fuelBed.moistureClasses.has('moistureDead1h')).toBe(true)
        expect([...fuelBed.moistureClasses]).toContain('moistureDead10h')
        expect([...fuelBed.moistureClasses]).toContain('moistureDead100h')
        expect([...fuelBed.moistureClasses]).not.toContain('moistureLiveHerb')
        expect([...fuelBed.moistureClasses]).toContain('moistureLiveStem')

    })

    it('has fully documented input parameters and state properties', () => {
        // Each FuelBed param and prop must be in vardoc
        const dash = '\n**********************************************\n'
        const propDocs = new PropDocs()
        for (let {key, type} of FuelBedProps) {
            const ok = propDocs.has(type)
            if (!ok)
                console.log(`${dash}*** FuelBedProp key '${key}' has type '${type}' undefined by WildfirePropDocsData${dash}`)
            expect(ok).toBe(true)
        }
        for (let {key, type} of FuelBedLifeProps) {
            const ok = propDocs.has(type)
            if (!ok)
                console.log(`${dash}*** FuelBedLifeProp key '${key}' has type '${type}' undefined by WildfirePropDocsData${dash}`)
            expect(ok).toBe(true)
        }
        for (let {key, type} of FuelBedParams) {
            const ok = propDocs.has(type)
            if (!ok)
                console.log(`${dash}*** FuelBedParams key '${key}' has type '${type}' undefined by WildfirePropDocsData${dash}`)
            expect(ok).toBe(true)
        }
    })
})