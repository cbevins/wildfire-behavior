/**
 * Given a *FuelModel* and the cured herb fraction, *FuelBed* sub-module
 * constructs all the wildland fuel bed properties required to estimate fire behavior.
 * 
 * In the **BehavePlus Fire Modelling System**, the 'Surface Fire Module'
 * determines surface fire behavior given fuel type (model), fuel curing,
 * fuel moisture, wind, and slope conditions.
 * 
 * The **wildfire-behavior** library splits the BehavePlus surface module into a
 * series of sub-modules based on their input parameter dependencies:
 * - a fuel model key is used to get a *FuelModel* reference from a *FuelCatalog*
 * - a *FuelModel* reference and a cured herb fraction are used to construct/update a *FuelBed*
 * - a *FuelBed* reference and a set of fuel moisture conditions are used to contruct/update a *Fuelignition*
 * - a *FuelIgnition* reference with wind and slope parameters are used to construct/update a *FireBehavior*
 * 
 * The **wildland-behavior** surface fire module may then be used (linked)
 * other modules such as :
 * - FireEllipse -> FireSize -> FireVector
 * - CrownFire -> CrownFractionBurned
 * - SurfaceSpotting -> CrownSpotting -> PileSpotting
 */
import { fraction } from './utils.js'

export const FuelBedParams = [
    {key: 'fuelModel', type: 'FuelModel', init: null, desc: 'Reference to a FuelModel'},
    {key: 'curedHerb', type: 'fuelCuring', init: 0, desc: 'Cured herbaceous fuel fraction'},
]

export const FuelBedProps = [
    {key: 'fuelModel', type: 'FuelModel', init: null, desc: 'Reference to a FuelModel'},
    {key: 'depth', type: 'fuelDepth', init: 1, desc: 'Fuel bed depth', units: 'ft'},
    {key: 'deadMext', type: 'fuelMois', init: 0.15, desc: 'Dead fuel moisture content of extinctyion', units: 'fraction'},
    {key: 'dead', type: 'FuelBedLife', init: {}, desc: 'Reference to the dead category FuelBedLife'},
    {key: 'live', type: 'FuelBedLife', init: {}, desc: 'Reference to the live category FuelBedLife'},
    {key: 'savr', type: 'fuelSavr', init: 0, desc: 'Fuel surface area-to-volume ratio', units: 'ft2/ft3'},
    {key: 'packingRatio', type: 'ratio', init: 0, desc: 'Volume of fuel per unit volume of fuel bed', units: 'ratio'},
    {key: 'propagatingFluxRatio', type: 'fireFluxRatio', init: 0, desc: 'ratio of propagating flux to reaction intensity', units: 'fraction'},
    {key: 'liveMextFactor', type: 'factor', init: 0, desc: 'Live category moisture content of extinction factor', units: 'factor'},
    {key: 'bulkDensity', type: 'fuelBulk', init: 0, desc: 'Ovendry fuel load per unit volume of fuel bed', units: 'lb/ft2'},
    {key: 'residenceTime', type: 'fireTime', init: 0, desc: 'Fire residence time', units: 'min'},
    {key: 'slopeK', type: 'factor', init: 0, desc: 'Slope factor "K"', units: 'factor'},
    {key: 'windB', type: 'factor', init: 0, desc: 'Wind factor "B"', units: 'factor'},
    {key: 'windI', type: 'factor', init: 0, desc: 'Wind factor "I"', units: 'factor'},
    {key: 'windK', type: 'factor', init: 0, desc: 'Wind factor "K"', units: 'factor'},
    {key: 'midflameWsrf', type: 'fraction', init: 0, desc: 'Midflame wind speed reduction factor', units: 'fraction'},
    {key: 'ovendryLoad', type: 'fuelLoad', init: 0, desc: 'Total fuel ovendry load', units: 'lb/ft2'},
    {key: 'isBurnable', type: 'boolean', init: false, desc: 'TRUE if fuel bed has a fuel load'},
    {key: 'isCurable', type: 'boolean', init: false, desc: 'TRUE if fuel bed has a particle with a "curable" life category'},
    {key: 'surfaceArea', type: 'fuelArea', init: 0, desc: 'Total fuel surface area', units: 'ft2'},
    {key: 'volume', type: 'fuelVol', init: 0, desc: 'Fuel volume'},
    {key: 'packingRatioFraction', type: 'ratio', init: 0, desc: 'Ratio of actual packing ratio to optimum packing ratio'},
    {key: 'packingRatioOpt', type: 'ratio', init: 0, desc: 'Optimum packing ratio'},
    {key: 'reactionVelocityExp', type: 'factor', init: 0, desc: 'Reaction velocity exponent "A"', uniits: 'factor'},
    {key: 'reactionVelocityMax', type: 'fireRxVel', init: 0, desc: 'Maximum fire reaaction velocity', units: '1/min'},
    {key: 'reactionVelocityOpt', type: 'fireRxVel', init: 0, desc: 'Optimum fire reaction velocity', units: '1/min'},
    {key: 'savr15', type: 'factor', init: 0, desc: 'Intermediate factor (savr**1.5)', units: 'factor'},
    {key: 'windC', type: 'factor', init: 0, desc: 'Wind factor "C"'},
    {key: 'windE', type: 'factor', init: 0, desc: 'Wind factor "E"', units: 'factor'},
    {key: 'moistureClasses', type: 'fuelMoisSet', init: null, desc: 'Set of all (dead and live) referenced moisture classes.'}
]

export const FuelBedLifeProps = [
    {key: 'fineFuelLoad', type: 'fuelLoad', init: 0, units: 'lb/ft2', desc: 'Life category fine fuel ovendry load'},
    {key: 'heatSource', type: 'fireRxInt', init: 0, units: 'btu/ft2/min', desc: 'Life category heat source contribution to the reaction intensity'},
    {key: 'netLoad', type: 'fuelLoad', init: 0, units: 'lb/ft2', desc: 'Life category size class weighted ovendry fuel load'},
    {key: 'ovendryLoad', type: 'fuelLoad', init: 0, units: 'lb/ft2', desc: 'Life category total ovendry fuel load'},
    {key: 'particles', type: 'fuelParticles', init: [], desc: 'Array of objects with ehn, fine fuel load, moisture class, and surface area wtg'},
    {key: 'savr', type: 'fuelSavr', init: 0, units: 'ft2/ft3', desc: 'Life category weighted surface area-to-volume ratio'},
    {key: 'surfaceArea', type: 'fuelArea', init: 0, units: 'ft2', desc: 'Life category total fuel surface area'},
    {key: 'volume', type: 'fuelVol', init: 0, units: 'ft3', desc: 'Life category total fuel volume'},
    {key: 'heat', type: 'fuelHeat', init: 0, units: 'btu/lb', desc: 'Life category weighted fuel low heat of combustion'},
    {key: 'mineralDamping', type: 'fraction', init: 0, units: 'fraction', desc: 'Life category mineral damping coefficient'},
    {key: 'moistureClasses', type: 'fuelMoisSet', init: null, desc: 'Set of all moistureClasses referenced by this life category.'}
]

export class FuelBed {
    /**
     * Returns a FuelBed with any curable fuels apportioned to their respective dead and live classes.
     * @param {object} params An object with at least the following properties:
     *  fuelModel: a reference to a FuelModel as returned by FuelModelCatalog::get()
     *  curedHerb: the cured herb fraction (required by 17 of the 40 Burgan and Scott fuel models)
     *  <curedOther>: any other cured fuel particle fractions required by any custom fuel models
     */
    constructor(params=null) {
        this.updates = 0
        if (params)
            this.update(params)
        else
            this.#init()
    }

    #init() {
        for(let {key, init} of FuelBedProps)
            this[key] = init
        this.moistureClasses = new Set()
        this.dead = new FuelBedLife('dead')
        this.live = new FuelBedLife('live')
        return this
    }

    /**
     * @param {object} params An object with at least the following properties:
     *  fuelModel: a reference to a FuelModel as returned by FuelModelCatalog::get()
     *  curedHerb: the cured herb fraction
     *  <curedOther>: any other cured fuel particle fractions required by a custom fuel model
     * @returns A reference to *this* FuelBed instance
     */

    update(params) {
        this.#init()
        this.updates++

        const { fuelModel } = params
        this.fuelModel = fuelModel      // Do we really need to keep a reference to the FuelModel around?

        this.depth = fuelModel.depth
        this.deadMext = fuelModel.deadMext
        for(let particle of fuelModel.particles) {
            if (particle.life === "curable")
                this.isCurable = true
            if (particle.ovendryLoad > 0)
                this.isBurnable = true
        }

        // If no fuel, we're done
        if (! this.isBurnable)
            return this

        const dead = new FuelBedLife('dead', params)
        dead.mext = fuelModel.deadMext
        const live = new FuelBedLife('live', params)
        live.mext = 5   // will be re-determined by the parent FuelBed
        const moistureClasses = new Set([...dead.moistureClasses, ...live.moistureClasses])

        // Accumulate fuel bed total surface area (ft2), ovendry load (lb/ft2), and volume (ft3)
        const ovendryLoad = dead.ovendryLoad + live.ovendryLoad
        const surfaceArea = dead.surfaceArea + live.surfaceArea
        const volume = dead.volume + live.volume

        // Assign fuel life category surface area weighting factors
        dead.surfaceAreaWtg = (surfaceArea > 0) ? dead.surfaceArea / surfaceArea : 0
        live.surfaceAreaWtg = (surfaceArea > 0) ? live.surfaceArea / surfaceArea : 0

        // Fuel bed characteristic surface area-to-volume ratio (ft2/ft3)
        const savr = dead.savr * dead.surfaceAreaWtg + live.savr * live.surfaceAreaWtg

        // Fuel bed packing ratio is the ratio of bulk density to particle density
        // Rothermel (1972) eq 31 (p 26)
        const packingRatio = (fuelModel.depth > 0) ? volume / fuelModel.depth : 0

        // Rothermel (1972) eq 37 (p 19, 26) and eq 69 (p32).
        const packingRatioOpt = (savr > 0) ? 3.348 / savr**0.8189 : 0

        // Ratio of packing ratio to the optimum packing ratio
        const packingRatioFraction = (packingRatioOpt > 0) ? packingRatio / packingRatioOpt : 0

        // Ratio of the no-wind, no-slope propagating flux (the numerator of the Rothermel (1972)
        // spread rate equation 1 with units btu/ft2/min) to the reaction intensity (btu/ft2/min)
        // See Rothermel (1972) eq 42 (p 20, 26) and eq 76 (p32).
        const propagatingFluxRatio = (savr > 0)
            ? Math.exp((0.792 + 0.681 * Math.sqrt(savr)) * (packingRatio + 0.1)) / (192 + 0.2595 * savr) : 0

        // This is the arbitrary variable 'A' used to derive the fuel bed optimum reaction velocity (1/min).
        // See Rothermel (1972) eq 39 (p19, 26) and 67 (p 31).
        const reactionVelocityExp = (savr > 0) ? 133 / savr**0.7913 : 0
        
        // Fuel bed maximum reaction velocity (1/min)
        // See Rothermel (1972) eq 36 (p 19, 26) and 68 (p 32).
        const savr15 = (savr > 0) ? savr**1.5 : 0
        const reactionVelocityMax = (savr15 > 0) ? savr15 / (495 + 0.0594 * savr15) : 0

        // Fuel bed optimum reaction velocity (min-1)
        // See Rothermel (1972) eq 38 (p 19, 26) and eq 67 (p 31).
        const reactionVelocityOpt = (packingRatioFraction > 0)
            ? reactionVelocityMax * packingRatioFraction**reactionVelocityExp
                * Math.exp(reactionVelocityExp * (1 - packingRatioFraction)) : 0

        // Fuel bed life category reaction intensity under ovendry fuel conditions (BTU/ft2/min)
        dead.reactionIntensityDry = reactionVelocityOpt * dead.heatSource
        live.reactionIntensityDry = reactionVelocityOpt * live.heatSource

        // The live fuel moisture content of extinction factor represents
        // the ratio of dead-to-live fuel mass that must be raised to ignition.
        // It is constant within a fuel bed, and applies ONLY to the LIVE fuel bed life category.
        // It was first described by Rothermel (1972) on page 35 and subsequently
        // refined in BEHAVE and BehavePlus to use the 'effective fuel load' and
        // 'effective heating number' to determine the ratio of fine dead to fine live fuels.
        // See Rothermel (1972) eq 88 on page 35.
        const liveMextFactor = (live.fineFuelLoad > 0) ? 2.9 * (dead.fineFuelLoad / live.fineFuelLoad) : 0

        // Open-canopy midflame wind speed reduction factor
        const f = Math.min(6, Math.max(fuelModel.depth, 0.1))
        const midflameWsrf = 1.83 / Math.log((20 + 0.36 * f) / (0.13 * f))

        //----------------------------------------------------------------------------------
        // The following are used by FireBehavior and therefore are saved as properties
        //----------------------------------------------------------------------------------
        
        // Fuel bed ovendry bulk density (lb/ft3) is only used to derive heat sink
        const bulkDensity = (fuelModel.depth > 0) ? ovendryLoad / fuelModel.depth : 0

        // Fuel bed flame residence time (min)
        const residenceTime = (savr > 0) ? 384 / savr : 0

        // Fuel bed slope coeffient `phiS` slope factor.
        // This factor is an intermediate parameter that is constant for a fuel bed,
        // and used to determine the fire spread slope coefficient `phiS`.
        // See Rothermel (1972) eq 51 (p 24, 26) and eq 80 (p 33).
        const slopeK = (packingRatio > 0) ? 5.275 * packingRatio**-0.3 : 0

        // Fuel bed wind coefficient `phiW` correlation factor `B`.
        // This factor is an intermediate parameter that is constant for a fuel bed,
        // and is used to derive the fire spread wind coefficient `phiW`.
        // See Rothermel (1972) eq 49 (p 23, 26) and eq 83 (p 33).
        const windB = (savr > 0) ? 0.02526 * savr**0.54 : 0

        // Fuel bed wind coefficient `phiW` correlation factor `C`.
        // This factor is an intermediate parameter that is constant for a fuel bed,
        // and is used to derive the fire spread wind coefficient `phiW`.
        // See Rothermel (1972) eq 48 (p 23, 26) and eq 82 (p 33).
        const windC = (savr > 0) ? 7.47 * Math.exp(-0.133 * savr**0.55) : 0

        // Fuel bed wind coefficient `phiW` correlation factor `E`.
        // This factor is an intermediate parameter that is constant for a fuel bed,
        // and is used to derive the fire spread wind coefficient `phiW`.
        // See Rothermel (1972) eq 50 (p 23, 26) and eq 82 (p 33).
        const windE = (savr > 0) ? 0.715 * Math.exp(-0.000359 * savr) : 0

        // Fuel bed wind coeffient `phiW` inverse K wind factor.
        // This factor is an intermediate parameter that is constant for a fuel bed,
        // and used to determine the fire spread wind coefficient `phiW`.
        // It is the inverse of the wind factor 'K', and is used to re-derive
        // effective wind speeds within the BEHAVE fire spread computations.
        // See Rothermel (1972) eq 47 (p 23, 26) and eq 79 (p 33).
        const windI = (packingRatioFraction > 0 && windC > 0) ?
            packingRatioFraction ** windE / windC : 0

        // Fuel bed wind coeffient `phiW` wind K factor.
        // This factor is an intermediate parameter that is constant for a fuel bed,
        // and used to determine the fire spread wind coefficient `phiW`.
        // See Rothermel (1972) eq 47 (p 23, 26) and eq 79 (p 33).
        const windK = (packingRatioFraction > 0 && windE > 0) ?
            windC * packingRatioFraction**-windE : 0

        this.dead = dead
        this.live = live
        this.savr = savr
        this.packingRatio = packingRatio
        this.propagatingFluxRatio = propagatingFluxRatio
        this.liveMextFactor = liveMextFactor
        this.bulkDensity = bulkDensity
        this.residenceTime = residenceTime
        this.slopeK = slopeK
        this.windB = windB
        this.windI = windI
        this.windK = windK
        this.midflameWsrf = midflameWsrf
        this.ovendryLoad = ovendryLoad
        this.isBurnable = this.ovendryLoad > 0
        this.surfaceArea = surfaceArea
        this.volume = volume
        this.packingRatioFraction = packingRatioFraction
        this.packingRatioOpt = packingRatioOpt
        this.reactionVelocityExp = reactionVelocityExp
        this.reactionVelocityMax = reactionVelocityMax
        this.reactionVelocityOpt = reactionVelocityOpt
        this.savr15 = savr15
        this.windC = windC
        this.windE = windE
        this.moistureClasses = moistureClasses
        return this
    }
}

/**
 * The FuelBedLife class converts Fuel Model parameters into a 'dead' or 'live'
 * fuel bed following the weighting procedures described by Rothermel (1972)
 * in the section titled 'Formulation of Fire Spread Model'.
 */
export class FuelBedLife {
    constructor(category, params=null) {
        this.updates = 0
        this.#init()
        if (params) this.#update(category, params)
    }
    
    #init() {
        for(let {key, init} of FuelBedLifeProps)
            this[key] = init
        this.moistureClasses = new Set()
        return this
    }

    #update(category, params) {
        this.updates++
        let { fuelModel } = params
        // Since fuel updates are generally processed much less frequently
        // than moisture updates, do as much computation as possible here
        const fineFuelLoadFactor = (category === 'dead') ? -138 : -500
        let lifeEffectiveMineral = 0
        let lifeFineFuelLoad = 0
        let lifeHeat = 0
        let lifeNetLoad = 0
        let lifeOvendryLoad = 0
        const lifeParticles = []
        let lifeSavr = 0
        let lifeSurfaceArea = 0
        let lifeSizeClassSurfaceArea = new Array(6).fill(0)
        let lifeVolume = 0
        const tmpParticles = []

        // First iterate through all the *FuelModelParticles* to derive intermediate properties
        // and accumulate life category surface area, surface area by size class,
        // ovendry load, fine fuel load, and volume.
        for(let particle of fuelModel.particles) {

            // Could this particle have fuel in this life category?
            if (particle.life === category || particle.life === "curable") {
                // Determine particle's ovendry load and accumulate it over this life category
                let loadFraction = 1
                // If particle is 'curable', determine its load fraction for this life category
                if (particle.life === "curable") {
                    if (!Object.hasOwn(params, particle.curingClass))
                        throw new Error(`FuelBedLife() fuel model ${fuelModel.number} has a curingClass '${particle.curingClass}' that is not defined in the input parameters object.`)
                    const curedFraction = params[particle.curingClass]
                    loadFraction = (category === "dead") ? curedFraction : 1 - curedFraction
                }
                const ovendryLoad = loadFraction * particle.ovendryLoad
                lifeOvendryLoad += ovendryLoad
                    
                // Determine particle's surface area (ft2) and accumulate it over this life category
                const surfaceArea = (particle.density > 0) ? (ovendryLoad * particle.savr) / particle.density : 0
                lifeSurfaceArea += surfaceArea

                // Determine particle's size class [0-5] and accumulate its surface area for this size class
                const sizeClass = this.calcFuelParticleSizeClass(particle.savr)
                lifeSizeClassSurfaceArea[sizeClass] += surfaceArea

                // Determine particle's volume and accumulate it over this life category
                const volume = (particle.density > 0) ? ovendryLoad / particle.density : 0
                lifeVolume += volume

                // Determine particle's net (mineral-free) load used in next section
                const netLoad = (1 - particle.totalMineral) * ovendryLoad

                // Determine particle's fine fuel load and accumulate it over this life category
                // Note that 'fine fuel load' is same as the 'effective heating number' for dead particles,
                // but is different for live particles
                const fineFuelLoad = (particle.savr > 0) ?
                    ovendryLoad * Math.exp(fineFuelLoadFactor / particle.savr) : 0
                lifeFineFuelLoad += fineFuelLoad

                // Determine particle's moisture class
                const moistureClass = (category === "dead") ? particle.deadMoistureClass : particle.liveMoistureClass

                // If there is any fuel load, store the particle moisture class
                if (ovendryLoad > 0) this.moistureClasses.add(moistureClass)

                // Particle 'effective heating number' is the fraction of the fuel particle load
                // that participates in the fire ignition and spread process. 
                // It is used to determine particle heat of pre-ignition regardless of life category
                // From Rothermel (1972) equations 14 (p 8, 26) and 77 (p 32):
                const effHeating = (particle.savr > 0) ? Math.exp(-138 / particle.savr) : 0

                // Save fuel particle properties that are needed for the next step
                tmpParticles.push({
                    effHeating,
                    effectiveMineral: particle.effectiveMineral,
                    fineFuelLoad,
                    heat: particle.heat,
                    moistureClass,
                    netLoad,
                    ovendryLoad,
                    savr: particle.savr,
                    sizeClass,
                    surfaceArea,
                })
            }
        }
        
        // Second, iterate through all the temporarily saved intermediate particles to determine
        // their weighting factors and accumulate the life category weighted properties
        for(let particle of tmpParticles) {
            // particle surface area weighting and size class surface area weighting
            const surfaceAreaWtg = (lifeSurfaceArea > 0) ? (particle.surfaceArea / lifeSurfaceArea) : 0

            // life category savr is surface area weighted weighted average of particle savr
            lifeSavr += particle.savr * surfaceAreaWtg

            // life category heat of combustion is surface area weighted average of particle heat
            lifeHeat += particle.heat * surfaceAreaWtg

            // effective (silica-free) mineral content uses weighting by particle surface area
            lifeEffectiveMineral += particle.effectiveMineral * surfaceAreaWtg

            // net load uses weighting by SIZE CLASS surface area
            const sizeClassSurfaceArea = lifeSizeClassSurfaceArea[particle.sizeClass]
            const netLoadWtg = (lifeSurfaceArea > 0) ? sizeClassSurfaceArea / lifeSurfaceArea : 0
            lifeNetLoad += particle.netLoad * netLoadWtg // NOTE that this is the ONLY prop to use SIZE CLASS WTG!!

            // Save only those FuelParticle properties needed for moisture content updates
            lifeParticles.push({
                effHeating: particle.effHeating,
                fineFuelLoad: particle.fineFuelLoad,
                moistureClass: particle.moistureClass,
                surfaceAreaWtg
            })
        }

        // Life category mineral damping coefficient
        const lifeMineralDamping = (lifeEffectiveMineral > 0)
            ? fraction(0.174 / lifeEffectiveMineral**0.19) : 1
        
        // Life category heat source contribution to reaction intensity
        const lifeHeatSource = lifeNetLoad * lifeHeat * lifeMineralDamping

        // These properties are required down stream by FuelIgnition
        this.fineFuelLoad = lifeFineFuelLoad
        this.heatSource = lifeHeatSource
        this.netLoad = lifeNetLoad
        this.ovendryLoad = lifeOvendryLoad
        this.particles = lifeParticles,  // nested object
        this.savr = lifeSavr
        this.surfaceArea = lifeSurfaceArea
        this.volume = lifeVolume
        // Informational, part of Rothermel basic equation
        this.heat = lifeHeat
        this.mineralDamping = lifeMineralDamping
        return this
    }
    
    // Returns a size class index [0-5]
    calcFuelParticleSizeClass(savr) {
        if (savr >= 1200) { return 0 }  // 0.00 - 0.04"
        if (savr >= 192) { return 1 }   // 0.04 - 0.25"
        if (savr >= 96) { return 2 }    // 0.25 - 0.50"
        if (savr >= 48) { return 3 }    // 0.50 - 1.00"
        if (savr >= 16) { return 4 }    // 1.00 - 3.00"
        return 5                        // 3.00+
    }
}
