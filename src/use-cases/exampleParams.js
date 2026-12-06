// This file contains some example params objects

// Input values for testing against BehavePlus v5 and v6
export const bp6Params = {
    // Creating a FuelModel
    fuelKey: '10',

    // Updating the FuelBed
    curedHerb: 0.778,

    // Updating the FuelIgnition
    moistureDead1h: 0.05,
    moistureDead10h: 0.07,
    moistureDead100h: 0.09,
    moistureLiveHerb: 0.5,
    moistureLiveStem: 1.5,

    // Updating canopy fuels and windspeed reduction
    canopyBase: 10,         // canopy base height (ft)
    canopyHeight: 50,       // canopy height (ft)
    canopyCover: 0.25,      // canopy cover (fraction)
    canopyBulkDensity: 0.02,// canopy bulk density (lb/ft3)
    canopyHeat: 8000,       // canopy fuel heat of combustion (Btu/lb)

    windSpeed20ft: 40*88,       // 40 mph in ft/min
    wsrf: 1,                    // wind speed reduction factor
    midflameWindSpeed: 10*88,

    // Updating the FireBehavior
    windBearing: 90,
    slopeRatio: 0.25,           // slopeDegrees: 14.03624347,
    aspect: 180,
    limitWindSpeedFactor: true,
    limitSpreadRateToWindSpeed: true,
    airTemp: 95,                // only used by scorch height

    // Updating the FireSize
    elapsedTime: 60,
    ignEast: 0,
    ignNorth: 0,
    ignX: 0,
    ignY: 0,

    // Updating the FireVectors
    betaFromHead: 45,
    psiFromHead: 45,
    calcVectorFlameLength: true,

    // Updating spotting distance
    downwindCoverHt: 50,   // Downwind tree/vegetation cover height (ft).
    downwindOpenCanopy: false,  // TRUE if downwind canopy is open, FALSE if downwind canopy is closed
    location: 'ridgeTop',       // 'midslopeWindward', 'valleyBottom', 'midslopeLeeward', or 'ridgeTop'
    ridgeToValleyDist: 2*5280,  // horizontal distance from ridge top to valley bottom (ft)
    ridgeToValleyElev: 3000,    // vertical distance from ridge top to valley bottom (ft)
    flameHt: 10,                // flame height from a *burning pile* (ft)
}

// An initial parameters template for client use and modification
export const zeroParams = {
    // Creating a FuelModel
    fuelKey: 101,

    // Updating the FuelBed
    curedHerb: 0,

    // Updating the FuelIgnition
    moistureDead1h: 0.1,
    moistureDead10h: 0.1,
    moistureDead100h: 0.1,
    moistureLiveHerb: 3,
    moistureLiveStem: 3,

    // Updating canopy fuels and windspeed reduction
    canopyBase: 0,          // canopy base height (ft)
    canopyHeight: 0,        // canopy height (ft)
    canopyCover: 0,         // canopy cover (fraction)
    canopyBulkDensity: 0,   // canopy bulk density (lb/ft3)
    canopyHeat: 8000,       // canopy fuel heat of combustion (Btu/lb)

    windSpeed20ft: 0,       // wind speed at 20-ft (ft/min)
    wsrf: 1,                // wind speed reduction factor [0..1]
    midflameWindSpeed: 0,   // wind speed at midflame height ft/min

    // Updating the FireBehavior
    windBearing: 0,
    slopeRatio: 0,          // slopeDegrees: 14.03624347,
    aspect: 180,
    airTemp: 77,            // only used for scorch heighr
    limitWindSpeedFactor: true,
    limitSpreadRateToWindSpeed: true,

    // Updating the FireSize
    elapsedTime: 0,
    ignEast: 0,
    ignNorth: 0,
    ignX: 0,
    ignY: 0,

    // Updating the FireVectors
    betaFromHead: 0,
    psiFromHead: 0,
    calcVectorFlameLength: true,

    // Updating spotting distance
    downwindCoverHt: 0,         // Downwind tree/vegetation cover height (ft).
    downwindOpenCanopy: false,  // TRUE if downwind canopy is open, FALSE if downwind canopy is closed
    location: 'ridgeTop',       // 'midslopeWindward', 'valleyBottom', 'midslopeLeeward', or 'ridgeTop'
    ridgeToValleyDist: 0,       // horizontal distance from ridge top to valley bottom (ft)
    ridgeToValleyElev: 0,       // vertical distance from ridge top to valley bottom (ft)
    flameHt: 0,                 // flame height from a *burning pile* (ft)
}
