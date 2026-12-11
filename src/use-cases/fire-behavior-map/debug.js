import { FireBehaviorMapState } from './FireBehaviorMapState.js'
import { FbfmChartState } from '../fbfm-chart/FbfmChartState.js'


const params = {
    fuelNum: 101,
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

// Get the FBFM chart values, which agrees with BP
const chart = new FbfmChartState()
chart.update(params)
const state = new FireBehaviorMapState()

// Generate FireBehaviorMapState equivalents
const results = []
for(let fbfm of chart.fbfm) {
    const chartNum = fbfm.fuelKey
    const chartRos = fbfm.fireBehavior.headingSpreadRate
    const chartFlame = fbfm.fireBehavior.flameLength

    params.fuelNum = chartNum
    const sfbfm = state.update(params)
    const stateNum = params.fuelNum
    const stateRos = sfbfm.fireBehavior.headingSpreadRate
    const stateFlame = sfbfm.fireBehavior.flameLength
    results.push({chartNum, stateNum, chartRos, stateRos, chartFlame, stateFlame})
}
console.table(results)

params.fuelNum = 101
const sfbfm = state.update(params)
console.log(params.fuelNum, sfbfm.fireBehavior.headingSpreadRate, sfbfm.fireBehavior.flameLength)
