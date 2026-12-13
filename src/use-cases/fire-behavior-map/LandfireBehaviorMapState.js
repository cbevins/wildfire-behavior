/*
The FireBehaviorState requires the following parameters to determine fire
characteristics at each map point/cell:

    For surface fire behavior (such as maximum spread rate, direction of
    maximum spread, fireline intensity, flame length, scorch height, heat per unit area):
    - fuel model number
    - cured herb fraction
    - dead fuel moistures 1-h, 10-h, and 100-h time lag fuels,
    - live fuel moistures for herb and stem
    - midflame wind speed and bearing
    - slope steepness and aspect

    For surface fire spotting (firebrand height, spotting distance over level terrain):
    - wind speed at 20ft
    - canopy height

    For crown fire behavior (spread rate, heat per unit area, fireline intensity,
    flame length, whether plume dominated or wind-driven):
    - wind speed at 20ft
    - canopy fuel heat per unit area

    LANDFIRE provides the following input parameters:
    - fuel model key,
    - slope degrees
    - aspect
    - canopy height
    - canopy base height
    - canopy cover
    - canopy bulk density

    The following input parameters must come from some other source
    - cured herb fraction
    - fuel moisture contents
    - wind speed at 20ft and wind direction

    LandfireBehaviorMapState estimates the following input parameters:
    - canopyWsrf
    - canopyFuelLoad
    - canopyFuelHpua
    - midflameWindSpeed
    - downwindCoverHt (for surface spotting distance only)
*/

import { FireBehaviorMapState  } from './FireBehaviorMapState.js'
import { calcCanopyFuelHpua, calcCanopyFuelLoad, calcMidflameWsrf } from "#lib"

function radians(degrees) { return (degrees * Math.PI) / 180 }
function slopeRatio(degrees) { return Math.tan(radians(degrees)) }

export class LandfireBehaviorMapState extends FireBehaviorMapState {
    constructor() {
        super()
        this.#makeSlopeTable()
    }

    #makeSlopeTable() {
        this.slopeTable = [0]
        for (let deg=1; deg<90; deg++)
            this.slopeTable.push(slopeRatio(deg))
    }

    // The client should pass in the raw LANDFIRE parameters:
    // 'FBFM40', 'SlpD', 'Asp', 'CH', 'CBH', 'CC', 'CBD', 'MISSING'
    // that are checked for missing values, decoded, and converted to module native units
    //
    // The client MUST handle missing data (especially for FBFM) BEFORE calling update()
    update(params) {
        const {FBFM40=-9999} = params
        if (FBFM40 === -9999)
            throw new Error(`LandfireBehaviorMapState.update() received invalid FBFM40 code '${FBFM40}'`)

        // Decode LANDFIRE params and convert to native units
        params = this.decode(params)
        params.fuelNum = FBFM40

        // Use the params.fuelNum to access the current cell's applicable FuelBed, FuelIgnition, FireBehavior
        const fbfm = this.fbfm[params.fuelNum]
        if (fbfm === undefined)
            throw new Error(`LandfireBehaviorMapState.update() received invalid FBFM40 code '${FBFM40}'`)

        // If the cell has unburnable fuel, no need to update its state
        if (! fbfm.isBurnable)
            return fbfm

        // 'midflameWindSpeed' is required by the FireBehaviorModule
        const wsrf = calcMidflameWsrf({
            fuelBed: fbfm.fuelBed, // type: 'FuelBed', desc: 'Reference to the FuelBed instance from step 3'
            canopyBase: 10,     // type: 'quantity', units: 'ft', desc: 'canopy base height'
            canopyHeight: 50,   // type: 'quantity', units: 'ft', desc: 'canopy height'
            canopyCover: 0.25,  // type: 'quantity', units: 'fraction', desc: 'canopy spatial coverage'
        })
        params.midflameWindSpeed = params.windSpeed20ft * wsrf
        
        // 'canopyFuelHpua' is required by the ActiveCrownFireBehavior module
        const {canopyBulkDensity, canopyFuelHeat=8000} = params
        const canopyLength = params.canopyHeight - params.canopyBase
        const canopyFuelLoad = calcCanopyFuelLoad({canopyLength, canopyBulkDensity})
        fbfm.params.canopyFuelHpua = calcCanopyFuelHpua({canopyFuelLoad, canopyFuelHeat})

        // Required by SpottingSurfaceFire module
        params.downwindCoverHt = params.canopyHeight
        params.downwindOpenCanopy = params.canopyCover < 0.5
        return this
    }

    decode(params) {
        const {Elev=0, SlpD=0, Asp=0, CH=0, CBH=0, CC=0, CBD=0, MISSING=-9999} = params

        // elev (1 = 1 m)
        params.elevation = (Elev === MISSING) ? 0 : Elev * 3.2808
        // slpD (1 = 1 deg)
        const slopeDeg = (SlpD === MISSING) ? 0 : SlpD
        params.slopeRatio = this.slopeTable[slopeDeg] 
        // asp (1 = 1 deg)
        params.aspect = (Asp === MISSING) ? 0 :  Asp
        // canopy cover (1 = 1%)
        params.canopyCover = (CC === MISSING) ? 0 : 0.01 * CC
        // canopy height (1 = 0.1 m)
        params.canopyHeight = (CH === MISSING) ? 0 : 0.1 * CH * 3.2808
        // canopy base (1 = 0.1 m)
        params.canopyBase = (CBH === MISSING) ? 0 : 0.1 * CBH * 3.2808
        // canopy bulk density (1 = 0.01 Kg/m3)
        params.canopyBulkDensity = (CBD === MISSING) ? 0 : 0.01 * CBD * 0.06242796
        return params
    }
}

const state = new LandfireBehaviorMapState()
state.update({FBFM40: 101})
