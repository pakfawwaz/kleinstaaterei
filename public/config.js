// PROTOTYPE - NOT FOR PRODUCTION
// Question: Is surviving as a small state, through marriage, patrons and armies that can turn on you, tense and readable over centuries of one-year turns?
// Date: 2026-12-10
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- Map ----
  provinceTarget: { value: 265, min: 150, max: 340, step: 1 },        // provinces on the Empire map
  riverBorderCost: { value: 30, min: 0, max: 80, step: 1 },         // how strongly borders follow rivers
  mountainBorderCost: { value: 4, min: 0, max: 20, step: 0.5 },     // how strongly borders follow ridges
  borderWobble: { value: 1.4, min: 0, max: 4, step: 0.1 },          // hand-drawn wobble of border lines (world px)

  // ---- Time ----
  endYear: { value: 2025, min: 1500, max: 2025, step: 1 },          // reaching this year wins
  autoYearSteps: { value: 16, min: 2, max: 120, step: 1 },          // steps (1/60 s) between auto-advanced years

  // ---- Economy (money in thousands of the era's coin per year) ----
  taxStart: { value: 0.2, min: 0.05, max: 0.5, step: 0.01 },        // starting tax rate
  wealthPerPopDev: { value: 1.0, min: 0.2, max: 3, step: 0.05 },    // province wealth = pop(k) x dev x this x era economy
  taxUnrest: { value: 14, min: 0, max: 40, step: 1 },               // unrest per year at 50% tax, linear from 15%
  ministryUpkeep: { value: 5, min: 0, max: 30, step: 1 },           // per ministry per year, x era economy
  multiTaskPenalty: { value: 0.15, min: 0, max: 0.4, step: 0.01 },  // efficiency lost per extra task a ministry covers
  devCost: { value: 260, min: 50, max: 1000, step: 10 },            // economy investment per +1 development (x dev x era)
  industryCost: { value: 220, min: 50, max: 1000, step: 10 },       // investment per +1 industry point (x era)
  industryStartYear: { value: 1760, min: 1600, max: 1900, step: 5 },
  courtPrestigeRate: { value: 0.06, min: 0, max: 0.3, step: 0.01 }, // prestige per 1 spent at court (/ era)
  debtLimit: { value: 3, min: 1, max: 10, step: 0.5 },              // bankruptcy when debt > this x yearly income
  popGrowth: { value: 0.0028, min: 0, max: 0.02, step: 0.0002 },    // base yearly growth before the industrial age
  popGrowthIndustrial: { value: 0.008, min: 0, max: 0.03, step: 0.0005 },

  // ---- Research ----
  researchBase: { value: 0.4, min: 0, max: 2, step: 0.05 },        // technology gained per year with no research, in units of the age's own pace
  researchGain: { value: 1.6, min: 0, max: 6, step: 0.1 },          // extra pace from research: x sqrt(share of income spent); 15% keeps you a little ahead
  inventorRate: { value: 1.5, min: 0, max: 5, step: 0.05 },        // yearly inventor chance = share of income on research x this (max 60%)
  devCap: { value: 7, min: 3, max: 30, step: 1 },                   // the ceiling of province development in 1356 (industry adds 1 per 25)
  devCapPerEra: { value: 1.5, min: 0, max: 5, step: 0.5 },           // the ceiling rises this much with each new age
  plateauCurve: { value: 2, min: 1, max: 6, step: 0.5 },             // how sharply development grows dearer near the ceiling: cost / (1 - (dev/ceiling)^this)
  costIncomeDiv: { value: 90, min: 20, max: 400, step: 5 },         // once income passes this x the era scale, costs follow income
  manpowerMul: { value: 3, min: 0.5, max: 10, step: 0.1 },          // men you can field = population x the age's mobilisation x this
  inventorBoost: { value: 0.05, min: 0, max: 0.5, step: 0.01 },     // pace each working inventor adds to your technology
  techBattleWeight: { value: 0.25, min: 0, max: 1, step: 0.01 },    // battle multiplier per tech level ahead of the world

  // ---- Armed forces ----
  upkeepMul: { value: 1.0, min: 0.2, max: 3, step: 0.05 },          // battalion upkeep scale
  raiseCostMul: { value: 2.5, min: 0.5, max: 6, step: 0.1 },        // raising cost = upkeep x this
  cohesionBase: { value: 0.55, min: 0.2, max: 1, step: 0.01 },      // a lone battalion's cohesion
  cohesionPerDoubling: { value: 0.08, min: 0, max: 0.2, step: 0.01 }, // cohesion per doubling of a formation
  sizeFreeBattalions: { value: 8, min: 1, max: 40, step: 1 },       // formations above this start to worry the court
  loyaltySizePenalty: { value: 0.75, min: 0, max: 3, step: 0.05 },   // loyalty lost per year: this x the square root of battalions above that
  loyaltyPaid: { value: 2, min: 0, max: 10, step: 0.5 },
  loyaltyUnpaid: { value: 12, min: 0, max: 40, step: 1 },
  fitBonus: { value: 0.1, min: 0, max: 0.4, step: 0.01 },           // bonus when a force fits its ministry
  mutinyLoyalty: { value: 30, min: 0, max: 60, step: 1 },
  coupLoyalty: { value: 22, min: 0, max: 50, step: 1 },
  coupShare: { value: 0.3, min: 0.05, max: 0.9, step: 0.01 },       // share of all men a formation needs to try a coup
  coupChance: { value: 0.35, min: 0, max: 1, step: 0.01 },          // yearly coup chance when disloyal and big enough
  battleK: { value: 1.6, min: 0.5, max: 4, step: 0.1 },             // how decisive power differences are

  // ---- AI and war ----
  graceYears: { value: 4, min: 0, max: 20, step: 1 },               // no war on you before this many years
  firstClaimMin: { value: 4, min: 1, max: 20, step: 1 },            // first claim on your land, years after start
  firstClaimMax: { value: 8, min: 1, max: 30, step: 1 },
  aiWarChance: { value: 0.02, min: 0, max: 0.3, step: 0.005 },     // yearly chance a stronger warlike neighbour attacks
  aiConsolidation: { value: 0.011, min: 0, max: 0.05, step: 0.001 }, // yearly chance a minor is swallowed, x era factor
  extinctMinor: { value: 0.007, min: 0, max: 0.06, step: 0.001 },   // yearly chance a small house dies out
  extinctMajor: { value: 0.003, min: 0, max: 0.03, step: 0.0005 },
  aiMob: { value: 1.0, min: 0.3, max: 3, step: 0.05 },              // AI army size scale
  rankProvinces: { value: 2, min: 1, max: 5, step: 1 },       // provinces needed per step up the ladder (Prince 3, Duke 5, Elector or Grand Duke 7, King 9 at 2)
  rankPrestige: { value: 25, min: 5, max: 80, step: 5 },      // prestige needed per step above Count
  rankCost: { value: 60, min: 10, max: 300, step: 5 },        // patent fees and coronation, x level squared x cost scale
  rankMarriage: { value: 0.04, min: 0, max: 0.15, step: 0.01 }, // better matches per level of rank
  capMinor: { value: 4, min: 2, max: 12, step: 1 },        // lay princes: most provinces an AI may hold in 1356 (grows by era)
  capChurch: { value: 3, min: 1, max: 10, step: 1 },       // church states, cities and republics
  capMajor: { value: 11, min: 5, max: 30, step: 1 },       // great houses (Austria, Bohemia, Brandenburg...)
  offmapArmy: { value: 1.0, min: 0.2, max: 3, step: 0.05 },          // army a power outside the Empire sends against you, scale
  warScoreWin: { value: 40, min: 10, max: 100, step: 1 },           // war score from a won battle
  attackRatio: { value: 1.5, min: 1, max: 4, step: 0.05 },          // a neighbour attacks only when this many times your defence
  truceYears: { value: 15, min: 0, max: 50, step: 1 },              // no new war from the same enemy for this long after a peace
  peaceBreather: { value: 3, min: 0, max: 15, step: 1 },            // no new war from anyone for this long after any peace
  imperialPeace: { value: 0.45, min: 0, max: 1, step: 0.05 },       // before 1806 the Empire's law scales wars on you by this (foreign powers x1.5)
  aiWarCap: { value: 0.12, min: 0, max: 0.5, step: 0.01 },          // most likely an attack on you can be in one year
  aiWhitePeace: { value: 0.22, min: 0, max: 1, step: 0.01 },        // yearly chance an attacker settles for white peace after 3 years
  callDefence: { value: 0.55, min: 0, max: 1, step: 0.05 },         // base chance an ally answers a call to a defensive war
  callOffence: { value: 0.3, min: 0, max: 1, step: 0.05 },          // base chance an ally joins a war you started
  callRefuseRel: { value: 10, min: 0, max: 40, step: 1 },           // relations lost with an ally that refuses your call
  cadetMinAge: { value: 16, min: 0, max: 30, step: 1 },             // youngest son you can install as ruler of a released territory
  cadetPrestige: { value: 4, min: 0, max: 20, step: 1 },            // prestige for founding a cadet line

  // ---- Dynasty ----
  birthChance: { value: 0.28, min: 0, max: 1, step: 0.01 },         // yearly chance of a child for a married man of the house (or a reigning woman), 17-45
  familyCap: { value: 30, min: 8, max: 80, step: 1 },              // living members of the house before only the ruler still has children
  autoMatch: { value: 0.12, min: 0, max: 1, step: 0.01 },           // yearly chance a grown, unmarried man of the house marries a minor match by himself
  autoMatchAge: { value: 22, min: 14, max: 40, step: 1 },           // age from which he does so (arrange a better match before)
  childDeath: { value: 0.025, min: 0, max: 0.1, step: 0.001 },      // yearly child death chance before 15 (falls with era)
  rulerDeathAge: { value: 0.0045, min: 0, max: 0.02, step: 0.0005 }, // extra death chance per year of age above 40
  marriageOfferChance: { value: 0.08, min: 0, max: 0.5, step: 0.01 },
  electMinProvinces: { value: 4, min: 1, max: 20, step: 1 },        // big enough to elect a new house
  electMinPrestige: { value: 60, min: 0, max: 100, step: 1 },       // ... or this much prestige

  // ---- Colonies ----
  costTradePost: { value: 90, min: 10, max: 1000, step: 5 },        // x era economy
  costPortCity: { value: 220, min: 10, max: 2000, step: 5 },
  costSettlerColony: { value: 170, min: 10, max: 2000, step: 5 },
  colonyRival: { value: 0.012, min: 0, max: 0.1, step: 0.001 },     // yearly chance another power takes an open site
  stageYears: { value: 15, min: 1, max: 60, step: 1 },              // years before a colony can advance a stage
};
