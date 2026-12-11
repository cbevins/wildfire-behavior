/*
This file contains BehavePlus v5 and v6 results for each FBFM
for testing and comparison given the following inputs:

const params = {
    curedHerb: 0.778,   // equivalent to 50% live herb fuel moisture
    moistureDead1h: 0.05,
    moistureDead10h: 0.07,
    moistureDead100h: 0.09,
    moistureLiveHerb: 0.5,
    moistureLiveStem: 1.5,
    midflameWindSpeed: 10*88,
    windBearing: 0,
    slopeRatio: 0.25,
    aspect: 180,
    limitWindSpeedFactor: false,
    limitSpreadRateToWindSpeed: false,
}
*/

// BP v5 and v6 results, which erroneously apply the
// live stem 150% fuel moisture to herb fuel (which should be 50%)
export const bp6RosFlErrata = [
    [4, 170.954683, 27.179710], // applies live stem moisture to live herb fuel
    [5, 20.843748, 3.547510],   // applies live stem moisture to live herb fuel
    [7, 67.153519, 8.514562],   // applies live stem moisture to live herb fuel
    [10, 19.292383, 7.126888],  // applies live stem moisture to live herb fuel
]

// [fuelNum, ros, flame, rosLimit=false, rosNoLimit, flameNoLimit]
// with CORRECTED ros and flame length values by applying
// a live stem fuel moisture of 50% instead of 150%
// to JUST fuel models 4, 5, 7, and 10.
export const bp6RosFl = [
    [1, 327.059127, 7.876140, true, 455.802874, 9.175353],
    [2, 171.068944, 12.742535],
    [3, 355.411260, 21.864789],
    [4, 371.413007, 41.243629], // 50% stem mc, applies live stem moisture to live herb fuel
    [5, 124.977515, 13.113910],   // 50% stem mc, applies live stem moisture to live herb fuel
    [6, 102.599632, 9.965290],
    [7, 109.939060, 10.883307],   // 50% stem mc, applies live stem moisture to live herb fuel
    [8, 6.224436, 1.805951, true, 6.526406, 1.845738],
    [9, 33.361817, 5.343880],
    [10, 38.605947, 10.363821],  // applies live stem moisture to live herb fuel
    [11, 15.685463, 5.174513],
    [12, 33.868696, 12.092969],
    [13, 41.110847, 15.831951],
    [101, 19.503481, 2.051732, true, 66.128115, 3.597880],   // gr1
    [102, 133.982962, 8.267621],
    [103, 156.861925, 11.556416],
    [104, 271.039025, 15.496048],
    [105, 210.258825, 19.148595],
    [106, 299.008770, 24.892999],
    [107, 397.716549, 32.861473],
    [108, 343.472997, 39.073392],
    [109, 615.157564, 56.272069],
    [121, 30.545813, 4.040398], // gs1
    [122, 50.285886, 6.869357],
    [123, 74.284095, 10.940210],
    [124, 50.388086, 16.650872],
    [141, 1.517587, 0.656719, true, 5.347131, 1.172154],  // sh1
    [142, 4.335292, 2.093508],
    [143, 7.047982, 2.961091],
    [144, 20.227954, 3.430232],
    [145, 98.336463, 16.629087],
    [146, 39.834727, 11.108680],
    [147, 62.855625, 15.501288],
    [148, 33.739965, 10.995341],
    [149, 74.066652, 20.962393],
    [161, 3.107747, 1.394624, true, 3.385886, 1.450712],  // tu1
    [162, 31.332337, 5.341987],
    [163, 58.278195, 9.882543],
    [164, 30.675115, 8.184089],
    [165, 17.096841, 9.203943],
    [181, 1.088370, 0.616290, true, 2.774956, 0.947908],  // tl1
    [182, 2.719546, 1.091977, true, 4.354645, 1.356012],
    [183, 3.750353, 1.445829, true, 4.989416, 1.648718],
    [184, 7.246201, 2.146541, true, 7.267947, 2.149501],
    [185, 13.878253, 3.450388],
    [186, 19.766571, 4.545992],
    [187, 7.403063, 3.007611],
    [188, 19.035843, 5.545463],
    [189, 28.130734, 7.940663],
    [201, 19.099024, 4.998402], //sb1
    [202, 50.047634, 10.169430],
    [203, 92.331139, 15.442090],
    [204, 177.800812, 21.518945],
]
