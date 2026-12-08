import { FbfmChart } from './FbfmChart.js'
import { FbfmChartState } from './FbfmChartState.js'
import { bp6RosFl } from './bp6RosFl.js'

import { describe, it, expect } from 'vitest'
import { parts, ppm, ppt } from '../../tests/assertions.js'
expect.extend({ parts })

function changeCount(results) {
    let nChanged = 0
    for(let result of results) {
        if (result.changed) nChanged++
    }
    return nChanged
}

function toObject(results) {
    const obj = {}
    for (let result of results)
        obj[result.code] = result
    return obj
}

const params = {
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

describe('FbfmChart and FbfmChartState use-case', () => {
    it(`constructs initial state:`, () => {
        const chart = new FbfmChart()
        expect(chart.fbfm.length).toBe(53)
    })

    it(`changes just dynamic fuel models when curedHerb changes:`, () => {
        const chart = new FbfmChart()
        chart.update({...params, curedHerb: 0})
        let results = chart.update({...params, curedHerb: 0.778})
        expect(changeCount(results)).toBe(17)
        let obj = toObject(results)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(false)
        expect(obj[4].changed).toBe(false)
        expect(obj[5].changed).toBe(false)
        expect(obj[7].changed).toBe(false)
        expect(obj[10].changed).toBe(false)
        expect(obj.gr1.changed).toBe(true)
        expect(obj.tu4.changed).toBe(false)
    })
    
    it(`changes just fuel models with dead100h when moistureDead100h changes:`, () => {
        const chart = new FbfmChart()
        chart.update({...params})
        let results = chart.update({...params, moistureDead100h: 0.01})
        expect(changeCount(results)).toBe(32)
        let obj = toObject(results)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(true)
    })
    
    it(`changes just fuel models with dead10h when moistureDead10h changes:`, () => {
        const chart = new FbfmChart()
        chart.update({...params})
        let results = chart.update({...params, moistureDead10h: 0.01})
        expect(changeCount(results)).toBe(43)
        let obj = toObject(results)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(true)
    })
    
    it(`changes just fuel models with dead1h when moistureDead1h changes:`, () => {
        const chart = new FbfmChart()
        chart.update({...params})
        let results = chart.update({...params, moistureDead1h: 0.01})
        expect(changeCount(results)).toBe(53)
        let obj = toObject(results)
        expect(obj[1].changed).toBe(true)
        expect(obj[2].changed).toBe(true)
    })
    it(`changes just fuel models with curableHerb or liveHerb when moistureLiveHerb changes:`, () => {
        const chart = new FbfmChart()
        chart.update({...params})
        let results = chart.update({...params, moistureLiveHerb: 0.6})
        expect(changeCount(results)).toBe(22)
        let obj = toObject(results)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(true)
        expect(obj[4].changed).toBe(true)
        expect(obj[5].changed).toBe(true)
        expect(obj[7].changed).toBe(true)
        expect(obj[10].changed).toBe(true)
        expect(obj.gr1.changed).toBe(true)
        expect(obj.tu4.changed).toBe(false)
    })

    it(`changes just fuel models with liveStem when moistureLiveStem changes:`, () => {
        const chart = new FbfmChart()
        chart.update({...params})
        let results = chart.update({...params, moistureLiveStem: 1.6})
        expect(changeCount(results)).toBe(18)
        let obj = toObject(results)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(false)
        expect(obj[4].changed).toBe(false)
        expect(obj[5].changed).toBe(false)
        expect(obj[7].changed).toBe(false)
        expect(obj[10].changed).toBe(false)
        expect(obj.gs1.changed).toBe(true)
    })

    it(`results cascade:`, () => {
        const chart = new FbfmChart()
        const p = {
            curedHerb: 0,
            moistureDead1h: 1,
            moistureDead10h: 1,
            moistureDead100h: 1,
            moistureLiveHerb: 3,
            moistureLiveStem: 3,
            midflameWindSpeed: 0,
            windBearing: 0,
            slopeRatio: 0,
            aspect: 180}
        chart.update(p)

        let results, obj
        p.curedHerb = 0.5
        results = chart.update(p)
        obj = toObject(results)

        expect(changeCount(results)).toBe(17)
        expect(obj[1].changed).toBe(false)
        expect(obj.gr1.changed).toBe(true)
        expect(obj.tu4.changed).toBe(false)
        p.moistureDead100h = 0.09
        results = chart.update(p)
        obj = toObject(results)

        expect(changeCount(results)).toBe(32)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(true)

        p.moistureDead10h = 0.07
        results = chart.update(p)
        obj = toObject(results)
        expect(changeCount(results)).toBe(43)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(true)

        p.moistureDead1h = 0.05
        results = chart.update(p)
        obj = toObject(results)
        expect(changeCount(results)).toBe(53)
        expect(obj[1].changed).toBe(true)
        expect(obj[2].changed).toBe(true)

        p.moistureLiveHerb = 0.5
        results = chart.update(p)
        obj = toObject(results)
        expect(changeCount(results)).toBe(22)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(true)
        expect(obj.gr1.changed).toBe(true)
        expect(obj.tu4.changed).toBe(false)

        p.moistureLiveStem = 1.5
        results = chart.update(p)
        obj = toObject(results)
        expect(changeCount(results)).toBe(18)
        expect(obj[1].changed).toBe(false)
        expect(obj[2].changed).toBe(false)
        expect(obj.gs1.changed).toBe(true)
    })

    it(`results agree with BehavePlus v5 and v6 (except 4, 5, 7, 10):`, () => {
        const chart = new FbfmChart()
        const result = chart.update(params)
        for (let i=0; i<result.length; i++) {
            const {number, ros, flame} = result[i]
            // BehavePlus v5 and v6 FBFM 2 correctly used live herb moisture,
            // but FBFM 4, 5, 7, and 10 INCORRECTLY used live stem moisture
            if (number !== 4 && number !== 5 && number !== 7 && number !== 10) {
                // console.log('index', i, 'model', number, result[i])
                const [bp6Number, bp6Ros, bp6Flame] = bp6RosFl[i]
                expect(number).toBe(bp6Number)
                expect(ros).parts(bp6Ros, ppm)
                expect(flame).parts(bp6Flame, ppm)
            }
        }
    })

    it(`results agree with BehavePlus v5 & v6 correcting for 4, 5, 7, 10):`, () => {
        const chart = new FbfmChart()
        // BP FBFM 4, 5, 7, and 10 erroneously used live stem moisture for its live herbs
        // So here we change herb moisture to 1.5 to match the BP live stem moisture
        let result = chart.update({...params, moistureLiveHerb: 1.5})
        for (let i=0; i<result.length; i++) {
            const {number, ros, flame} = result[i]
            // BehavePlus v5 and v6 static fuel models that use stem instead of herb moisture
            if (number === 4 || number === 5 || number === 7 || number === 10) {
                // console.log('index', i, 'model', number, result[i])
                const [bp6Number, bp6Ros, bp6Flame] = bp6RosFl[i]
                expect(number).toBe(bp6Number)
                expect(ros).parts(bp6Ros, ppm)
                expect(flame).parts(bp6Flame, ppm)
            }
        }
    })
})
