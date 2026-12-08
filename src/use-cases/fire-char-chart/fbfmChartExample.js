import { FbfmChart } from './FbfmChart.js'

const params = {
    curedHerb: 0,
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

const chart = new FbfmChart()
let results = chart.update(params)
console.table(results)
results = chart.update(params)
console.table(results)
