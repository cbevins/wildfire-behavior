import { WildfireBehaviorModule } from "./WildfireBehaviorModule.js"

// ----------------------------------------------------------------------------
// Direct input of midflame wind speed
// ----------------------------------------------------------------------------

export const MidflameFromInputParams = [
    {key: 'midflameWindSpeed', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at midflame height'},
]

export const MidflameFromInputProps = [
    {key: 'midflameWindSpeed', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at midflame height'},
]

export class MidflameFromInput extends WildfireBehaviorModule {
    constructor(params=null) {
        super(MidflameFromInputParams, MidflameFromInputProps)
        if (params)
            this.update(params)
    }

    update(params) {
        this.refresh()
        const {midflameWindSpeed=0} = params
        this.midflameWindSpeed = midflameWindSpeed
        return this
    }
}

// ----------------------------------------------------------------------------
// Midflame wind speed derived input of midflame wind speed reduction factor
// and the 20-ft wind speed
// ----------------------------------------------------------------------------

export const MidflameFromWrsfParams = [
    {key: 'windSpeed20ft', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at 20-ft'},
    {key: 'wsrf', type: 'fraction', init: 1, units: 'fraction', desc: 'Midflame wind speed reduction factor'},
]

export const MidflameFromWsrfProps = [
    {key: 'midflameWindSpeed', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at midflame height'},
]

export class MidflameFromWsrf extends WildfireBehaviorModule {
    constructor(params=null) {
        super(MidflameFromWrsfParams, MidflameFromWsrfProps)
        if (params)
            this.update(params)
    }

    update(params) {
        this.refresh()
        const {windSpeed20ft=0, wsrf=1} = params
        this.midflameWindSpeed = wsrf * windSpeed20ft
        return this
    }
}

// ----------------------------------------------------------------------------
// Midflasme wind speed estimated from 20-ft wind speed and the lower of the
// fuel bed wrsf or the canopy wrdf
// ----------------------------------------------------------------------------

export const MidflameFromFuelCanopyParams = [
    {key: 'windSpeed20ft', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at 20-ft'},
    {key: 'canopyBase', type: 'treeHt', init: 0, units: 'ft', desc: 'Canopy base height'},
    {key: 'canopyHeight', type: 'treeHt', init: 0, units: 'ft', desc: 'Canopy height'},
    {key: 'canopyCover', type: 'fraction', init: 0, units: 'fraction', desc: 'Portion of ground with canopy above it'},
    {key: 'fuelWsrf', type: 'fraction', init: 1, units: 'fraction', desc: 'Fuel bed induced midflame wind speed reduction factor'},
]

export const MidflameFromFuelCanopyProps = [
    {key: 'canopyWsrf', type: 'fraction', init: 1, units: 'fraction', desc: 'Canopy induced midflame wind speed reduction factor'},
    {key: 'wsrf', type: 'fraction', init: 1, units: 'fraction', desc: 'Midflame wind speed reduction factor'},
    {key: 'midflameWindSpeed', type: 'windSpeed', init: 0, units: 'ft/min', desc: 'Wind speed at midflame height'},
]

export class MidflameFromFuelCanopy extends WildfireBehaviorModule {
    constructor(params=null) {
        super(MidflameFromFuelCanopyParams, MidflameFromFuelCanopyProps)
        if (params)
            this.update(params)
    }

    update(params) {
        this.refresh()
        const {windSpeed20ft=0, canopyBase=0, canopyHeight=0, canopyCover=0, fuelWsrf=1} = params

        // Values if no canopy or low canopy fill ...
        this.canopyWsrf = 1
        this.wsrf = fuelWsrf
        this.midflameWindSpeed = windSpeed20ft

        if (canopyCover <= 0.01 || canopyHeight < 6)
            return this

        const crownRatio = (Math.max(0, canopyHeight - canopyBase) / canopyHeight)
        const canopyFill = canopyCover * crownRatio / 3
        if (canopyFill < 0.05)
            return this

        this.canopyWsrf = 0.555 / (Math.sqrt(canopyFill * canopyHeight)
            * Math.log((20 + 0.36 * canopyHeight) / (0.13 * canopyHeight)))
        this.wsrf = Math.min(fuelWsrf, this.canopyWsrf)
        this.midflameWindSpeed = windSpeed20ft * this.wsrf
        return this
    }
}
