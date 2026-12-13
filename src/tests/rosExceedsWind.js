// attempt to find a condition when ros exceeds effective wind speed
import { FbfmChartState, FbfmFireBehavior } from '#lib'

const params = {
    curedHerb: 1,
    moistureDead1h: 0.01,
    moistureDead10h: 0.01,
    moistureDead100h: 0.01,
    moistureLiveHerb: 0.01,
    moistureLiveStem: 0.01,
    midflameWindSpeed: 10*88,
    windBearing: 0,
    slopeRatio: installed __sveltets_2_allPropsType0,
    aspect: 180,
}

function allFbfm() {
    const chart = new FbfmChartState()
    chart.update(params)
    const table = []
    for(let fbfm of chart.fbfm) {
        const {code} = fbfm.fuelModel
        const {windB} = fbfm.fuelBed
        const {noWindSpreadRate} = fbfm.fuelIgnition
        const {headingSpreadRate, effWindSpeed, effWindLimitExceeded, spreadRateExceedsEffWind} = fbfm.fireBehavior
        table.push({code, noWindSpreadRate, headingSpreadRate, effWindSpeed, windB,
            flag1: effWindLimitExceeded, flag2: spreadRateExceedsEffWind})
    }
    console.table(table)
}
allFbfm()

const fuelKey = 'gr9'
const fbfm = new FbfmFireBehavior({...params, fuelKey})
const {windB} = fbfm.fuelBed
const {noWindSpreadRate} = fbfm.fuelIgnition
const {headingSpreadRate, effWindSpeed, spreadRateExceedsEffWind} = fbfm.fireBehavior
const result = {fuelKey, noWindSpreadRate, headingSpreadRate, windB, effWindSpeed, flag: spreadRateExceedsEffWind}
console.log(result)