import { WildfireBehaviorModule } from "./WildfireBehaviorModule.js"
import { FireEllipseProps } from './FireEllipse.js'

export const FireSizeParams = [
    {key: 'fireEllipse', type: 'FireEllipse', init: null, desc: 'Reference to a FireEllipse'},
    {key: 'elapsedTime', type: 'fireTime'},
    {key: 'ignEast', type: 'easting', init: 0, desc: 'Fire ellipse ignition point easting'},
    {key: 'ignNorth', type: 'northing', init: 0, desc: 'Fire ellipse ignition point northing'},
    {key: 'ignX', type: 'easting', init: 0, desc: 'Fire ellipse ignition point local x-coordinate'},
    {key: 'ignY', type: 'northing', init: 0, desc: 'Fire ellipse ignition point local y-coordinate'},
]

export const FireSizeProps = [...FireEllipseProps,
    {key: 'headingDistance', type: 'fireDistance', init: 0, desc: ''},
    {key: 'backingDistance', type: 'fireDistance', init: 0, desc: ''},
    {key: 'elapsedTime', type: 'fireTime', init: 0, desc: ''},
    {key: 'fDistance', type: 'fireDistance', init: 0, desc: ''},
    {key: 'gDistance', type: 'fireDistance', init: 0, desc: ''},
    {key: 'hDistance', type: 'fireDistance', init: 0, desc: ''},
    {key: 'latusRectumDistance', type: 'fireDistance', init: 0, desc: ''},
    {key: 'length', type: 'fireDistance', init: 0, desc: ''},
    {key: 'width', type: 'fireDistance', init: 0, desc: ''},
    {key: 'area', type: 'fireSize', init: 0, units: 'ft2', desc: ''},
    {key: 'acres', type: 'fireSize', init: 0, units: 'ac', desc: ''},
    {key: 'perimeter', type: 'fireDistance', init: 0, desc: ''},
    {key: 'ignEast', type: 'easting', init: 0, desc: ''},
    {key: 'ignNorth', type: 'northing', init: 0, desc: ''},
    {key: 'ignX', type: 'easting', init: 0, desc: ''},
    {key: 'ignY', type: 'northing', init: 0, desc: ''},
    {key: 'centerX', type: 'easting', init: 0, desc: ''},
    {key: 'centerY', type: 'northing', init: 0, desc: ''},
    {key: 'centerE', type: 'easting', init: 0, desc: ''},
    {key: 'centerN', type: 'northing', init: 0, desc: ''},
]

export class FireSize extends WildfireBehaviorModule{
    constructor(params=null) {
        super(FireSizeParams, FireSizeProps)
        if (params)
            this.update(params)
    }
    
    update(params) {
        this.refresh()
        // Get required inputs
        let {fireShape, elapsedTime=1, ignEast=0, ignNorth=0, ignX=0, ignY=0} = params
        if (fireShape.headingSpreadRate <= 0)
            return this

        // Distance (ft) between the *ignition point* and the fire ellipse head
        const headingDistance = fireShape.headingSpreadRate * elapsedTime
        
        // Distance (ft) between the *ignition point* and the fire ellipse back
        const backingDistance = fireShape.backingSpreadRate * elapsedTime

        // Major semi-axis length (ft) [aka 'rx']
        const fDistance = fireShape.fSpreadRate * elapsedTime

        // Distance (ft) between ignition and center points
        const gDistance = fireShape.gSpreadRate * elapsedTime

        // Minor semi-axis length (ft) [aka 'ry']
        const hDistance = fireShape.hSpreadRate * elapsedTime

        // Latus rectum semi-chord length (ft)
        const latusRectumDistance = fireShape.latusRectumSpreadRate * elapsedTime

        // Total ellipse length (ft)
        const length = fireShape.majorExpansionRate * elapsedTime

        // Total ellipse width (ft)
        const width = fireShape.minorExpansionRate * elapsedTime
        
        // Ellipse area (ft2)
        const area = (Math.PI * length * width) / 4
        const acres = area / (66*660)

        // Ellipse perimeter length (ft) using Ramanujan's approximation.
        const a = fDistance, b = hDistance
        const h = (a - b)**2 / (a + b)**2
        const perimeter = Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))

        // Since getBetaFireVector() cannot be used to determine the center point position,
        // we have to do it hgere manually
        const centerX = ignX + gDistance * fireShape.rotationCos
        const centerY = ignY + gDistance * fireShape.rotationSin
        const centerE = centerX + ignEast - ignX
        const centerN = centerY + ignNorth - ignY

        // New properties added by *this* FireSize
        this.headingSpreadRate = fireShape.headingSpreadRate
        this.lengthWidthRatio = fireShape.lengthWidthRatio
        this.flameLength = fireShape.flameLength
        this.headingFromNorth = fireShape.headingFromNorth
        this.eccentricity = fireShape.eccentricity
        this.backingSpreadRate = fireShape.backingSpreadRate
        this.majorExpansionRate = fireShape.majorExpansionRate
        this.minorExpansionRate = fireShape.minorExpansionRate
        this.fSpreadRate = fireShape.fSpreadRate
        this.hSpreadRate = fireShape.hSpreadRate
        this.gSpreadRate = fireShape.gSpreadRate
        this.latusRectumSpreadRate = fireShape.latusRectumSpreadRate
        this.effectiveWindSpeed = fireShape.effectiveWindSpeed
        this.firelineIntensity = fireShape.firelineIntensity
        this.heatPerUnitArea = fireShape.heatPerUnitArea
        this.rotationDeg = fireShape.rotationDeg
        this.rotationRad = fireShape.rotationRad
        this.rotationCos = fireShape.rotationCos
        this.rotationSin = fireShape.rotationSin
        this.rotationCosInv = fireShape.rotationCosInv
        this.rotationSinInv = fireShape.rotationSinInv

        // Clone properties from the source FireShape
        this.headingDistance = headingDistance
        this.backingDistance = backingDistance
        this.elapsedTime = elapsedTime
        this.fDistance = fDistance
        this.gDistance = gDistance
        this.hDistance = hDistance
        this.latusRectumDistance = latusRectumDistance
        this.length = length
        this.width = width
        this.area = area
        this.acres = acres
        this.perimeter = perimeter
        this.ignEast = ignEast
        this.ignNorth = ignNorth
        this.ignX = ignX
        this.ignY = ignY
        this.centerX = centerX
        this.centerY = centerY
        this.centerE = centerE
        this.centerN = centerN
        return this
    }
}
