import { WildfireBehaviorModule } from "./WildfireBehaviorModule.js"
import { clockwiseFromHeadToBearing, clockwiseFromHeadToRotation,
    getFlameLength, getScorchHeight, toRadians } from './utils.js'
import { calcBetaFromTheta, calcPsiFromTheta, calcThetaFromBeta } from './calcEllipseAngles.js'

export const FireVectorBetaParams = [
    {Pkey: 'fireSize', type: 'FireSize', init: null, desc: 'Reference to a FireSize insyance'},
    {key: 'betaFromHead', type: 'angle', unit: 0, units: 'deg', desc: 'beta angle in degrees clockwise from fire head'},
    {key: 'calcVectorFlameLength', type: 'boolean', init: true, desc: 'calculate fire vector flame length'},
]

export const FireVectorPsiParams = [
    {Pkey: 'fireSize', type: 'FireSize', init: null, desc: 'Reference to a FireSize insyance'},
    {key: 'psiFromHead', type: 'angle', unit: 0, units: 'deg', desc: 'psi angle in degrees clockwise from fire head'},
    {key: 'calcVectorFlameLength', type: 'boolean', init: true, desc: 'calculate fire vector flame length'},
]

export const FireVectorProps = [
    { key: 'angleFromHead', type: 'angle', units: 'deg', init: 0, desc: 'Vector angle from fire head'},
    { key: 'bearing', type: 'bearing', init: 0, units: 'deg', desc: 'Vector bearing degrees clockwuse from north'},
    { key: 'ratio', type: 'fraction', init: 1, desc: 'Vector-to-head velocity ratio'},
    { key: 'spreadRate', type: 'fireRos', init: 0, units: 'ft/min', desc: 'Fire vector spread rate'},
    { key: 'distance', type: 'fireDist', init: 0, units: 'ft', desc: 'Fire vector spread distance'},
    { key: 'firelineIntensity', type: 'fireFli', init: 0, units: 'btu/ft/s', desc: 'Vector fireline intensity'},
    { key: 'flameLength', type: 'flameLength', init: 0, units: 'ft', desc: 'Fire vector flame length'},
    { key: 'x', type: 'easting', init: 0, desc: 'Ignition point easting'},
    { key: 'y', type: 'northing', init: 0, desc: 'Ignition point northing'},
    { key: 'east', type: 'easting', init: 0, desc: 'Easting at head of the fire vector'},
    { key: 'north', type: 'northing', init: 0, desc: 'Northing at head of the fire vector'},
    { key: 'scorchHeight', type: 'scorchHt', init: 0, units: 'ft', desc: 'Fire vector scorch height'},
    // FireVectorBeta6 also adds: theta, psi, psiRos 
]

export class FireVector extends WildfireBehaviorModule{
    constructor(someParams) {
        super(someParams, FireVectorProps)
    }

    /**
     * 
     * @param {object} params Object with following properties:
     * - [opt] airTemp=77, air temperature (F)
     * - [opt] midflameWindSpeed=0, wind speed at midflame height (ft/min)
     * @returns 
     */
    getScorchHeight(params) {
        const {airTemp=77, midflameWindSpeed=0} = params
        this.scorchHeight = getScorchHeight(this.firelineIntensity, airTemp, midflameWindSpeed)
        return this.scorchHeight
    }
}

//------------------------------------------------------------------------------
// FireVectorBeta()
// 'Beta' fire vectors are anchored at the FireEllipse ignition point
// at [ignX, ignY] in the local coordinate system,
// or at [ignEast, ignNorth] projected coordinate system.
//------------------------------------------------------------------------------
export class FireVectorBeta extends FireVector {
    /**
     * @param {object} params Object with following properties:
     * - [req] fireSize: Reference an object returned by new FireSize(params) or fireSize.update(params)
     *          or has following properties:
     *              {bearing, eccentricity, headingSpreadRate, firelineIntensity, rotationDeg,
     *              elapsedTime, ignX, ignY, ignEast, ignNorth}
     * - [opt] betaFromHead=0, fire vector angle in degrees clockwise from fire head
     */
    constructor(params=null) {
        super(FireVectorBetaParams)
        if(params) this.update(params)
    }

    update(params) {
        this.refresh()
        
        // Get required fireSize (and fireShape) input properties
        const {fireSize, betaFromHead=0, calcVectorFlameLength=true} = params
        const {headingFromNorth, eccentricity:e, headingSpreadRate, firelineIntensity, rotationDeg,
            elapsedTime, ignX, ignY, ignEast, ignNorth,} = fireSize
        if (headingSpreadRate <= 0)
            return this

        // betaRotation is the *counter-clockwise* rotation from fire heading
        const betaRotation = clockwiseFromHeadToRotation(betaFromHead)
        const betaRadians = toRadians(betaRotation + rotationDeg)

        this.angleFromHead = betaFromHead
        this.bearing = clockwiseFromHeadToBearing(betaFromHead, headingFromNorth)

        this.ratio = (1 - e) / (1 - e * Math.cos(toRadians(betaRotation)))
        this.spreadRate = this.ratio * headingSpreadRate
        this.distance = this.spreadRate * elapsedTime
        this.firelineIntensity = this.ratio * firelineIntensity

        // Perimeter position requires 2 more trancendentals
        this.x = ignX + this.distance * Math.cos(betaRadians)
        this.y = ignY + this.distance * Math.sin(betaRadians)
        this.east = this.x + ignEast - ignX
        this.north = this.y + ignNorth - ignY

        if (calcVectorFlameLength)
            this.flameLength = getFlameLength(this.firelineIntensity)
        return this
    }
}

//------------------------------------------------------------------------------
// FireVectorBeta6() uses Psi angle's fireline intensity
//------------------------------------------------------------------------------

export class FireVectorBeta6 extends FireVectorBeta {
    constructor(params=null) {
        super()
        if(params) this.update(params)
    }

    update(params) {
        super.update(params)
        const {fireSize, betaFromHead=0, calcVectorFlameLength=true} = params
        if (fireSize.headingSpreadRate <= 0)
            return this

       // betaRotation is the *counter-clockwise* rotation from fire heading
        const betaRotation = clockwiseFromHeadToRotation(betaFromHead)

        // Adjust fireline intensity to use psi distance
        this.theta = calcThetaFromBeta(fireSize, betaRotation)
        this.psi = calcPsiFromTheta(fireSize, this.theta)
        this.psiRos = calcPsiSpreadRate(fireSize, this.psi)
        this.firelineIntensity = fireSize.firelineIntensity * this.psiRos / fireSize.headingSpreadRate

        if (calcVectorFlameLength)
            this.flameLength = getFlameLength(this.firelineIntensity)
        return this
    }
}

// Returns a FireVectorBeta where the angle from the ignition point intersects the left flank
export class FireVectorBetaAtLeftFlank extends FireVectorBeta {
    constructor(params=null) {
        super()
        if(params) this.update(params)
    }
    
    update(params) {
        const {fireSize} = params
        if (fireSize.headingSpreadRate <= 0)
            return this
        const betaFromHead = calcBetaFromTheta(fireSize, 270)
        return super.update({...params, betaFromHead})
    }
}

// Returns a FireVectorBeta where the angle from the ignition point intersects the right flank
export class FireVectorBetaAtRightFlank extends FireVectorBeta {
    constructor(params=null) {
        super()
        if(params) this.update(params)
    }
    
    update(params) {
        const {fireSize} = params
        if (fireSize.headingSpreadRate <= 0)
            return this
        const betaFromHead = calcBetaFromTheta(fireSize, 90)
        return super.update({...params, betaFromHead})
    }
}

export class FireVectorPsi extends FireVector {
    constructor(params=null) {
        super(FireVectorPsiParams)
        if(params) this.update(params)
    }

    update(params) {
        this.refresh()
        
        // Get required fireSize (and fireShape) input properties
        const {fireSize, psiFromHead=0, calcVectorFlameLength=true} = params
        if (fireSize.headingSpreadRate <= 0)
            return this

        // Get required fireEllipse/fireSize/firePosition input properties from fireSize
        const {headingFromNorth, headingSpreadRate, firelineIntensity, rotationDeg,
            ignX, ignY, ignEast, ignNorth} = fireSize

        // psiRotation is the *counter-clockwise* rotation from fire heading
        const psiRotation = clockwiseFromHeadToRotation(psiFromHead)
        const psiRadians = toRadians(psiRotation + rotationDeg)

        this.angleFromHead = psiFromHead
        this.bearing = clockwiseFromHeadToBearing(psiFromHead, headingFromNorth)

        this.spreadRate = calcPsiSpreadRate(fireSize, psiRotation)
        this.distance = this.spreadRate * fireSize.elapsedTime
        this.ratio = (headingSpreadRate > 0) ? this.spreadRate / headingSpreadRate : 0
        this.firelineIntensity = this.ratio * firelineIntensity

        this.x = ignX + this.distance * Math.cos(psiRadians)
        this.y = ignY + this.distance * Math.sin(psiRadians)
        this.east = this.x + ignEast - ignX
        this.north = this.y + ignNorth - ignY

        if (calcVectorFlameLength)
            this.flameLength = getFlameLength(this.firelineIntensity)
        return this
    }
}

export class FireVectorBack extends FireVectorBeta {
    constructor(params=null) {
        super()
        if(params) this.update(params)
    }
    
    update(params) {
        return super.update({...params, betaFromHead: 180})
    }
}

export class FireVectorHead extends FireVectorBeta {
    constructor(params=null) {
        super()
        if(params) this.update(params)
    }
    
    update(params) {
        return super.update({...params, betaFromHead: 0})
    }
}

// Returns spread rate from the ellipse *perimeter* (or 'fire front')
// at 'psiDegrees' *counter-clockwise* rotation from the heading direction
// Catchpole et.al. (1982) Equation 7
export function calcPsiSpreadRate(fireEllipse, psiDegrees) {
    const f = fireEllipse.fSpreadRate
    const g = fireEllipse.gSpreadRate
    const h = fireEllipse.hSpreadRate
    if (f <=0 || h <=0 || g <= 0) return 0
    const psi = toRadians(psiDegrees)
    const cosPsi = Math.cos(psi)
    const cos2Psi = cosPsi * cosPsi
    const sin2Psi = 1 - cos2Psi
    const ros = g * cosPsi + Math.sqrt((f * f * cos2Psi) + (h * h * sin2Psi))
    return ros
}
