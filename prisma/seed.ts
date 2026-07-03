/**
 * Seed data — 10 PMAGY socio-economic domains, 40 monitorable indicators,
 * and 24 sample SC-majority villages across Tamil Nadu with randomized
 * (but reproducible) need-assessment results.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// --- 10 domains as per PMAGY guidelines -----------------------------------
const DOMAINS: { name: string; icon: string; weight: number; indicators: [string, string][] }[] = [
  {
    name: "Drinking Water & Sanitation",
    icon: "🚰",
    weight: 15,
    indicators: [
      ["Piped water supply to all households", "100% FHTC under Jal Jeevan Mission"],
      ["Individual household toilets", "100% IHHL coverage, ODF status sustained"],
      ["Drainage system (pucca covered drains)", "All habitations covered"],
      ["Solid & liquid waste management", "Functional SLWM system in village"],
    ],
  },
  {
    name: "Education",
    icon: "🏫",
    weight: 13,
    indicators: [
      ["Primary school within 1 km", "Functional govt primary school access"],
      ["100% enrolment of SC children", "No out-of-school child aged 6-14"],
      ["Zero dropout at elementary level", "Dropout rate 0% for SC students"],
      ["Anganwadi centre functional", "ICDS services to all eligible children"],
      ["Digital classroom / smart education aids", "At least one smart classroom"],
    ],
  },
  {
    name: "Health & Nutrition",
    icon: "🏥",
    weight: 13,
    indicators: [
      ["Sub-centre / HWC within 3 km", "Functional health & wellness centre"],
      ["Full immunization of children", "100% immunization coverage"],
      ["Institutional deliveries", ">= 90% institutional delivery rate"],
      ["No child with severe malnutrition", "SAM prevalence 0%"],
    ],
  },
  {
    name: "Rural Roads & Housing",
    icon: "🛣️",
    weight: 11,
    indicators: [
      ["All-weather road connectivity", "PMGSY all-weather road to village"],
      ["Internal pucca roads (CC roads)", "All internal streets pucca"],
      ["No kutcha / dilapidated houses", "100% pucca housing (PMAY-G saturation)"],
      ["Street lighting in SC habitations", "Functional street lights, all streets"],
    ],
  },
  {
    name: "Electricity & Clean Fuel",
    icon: "⚡",
    weight: 9,
    indicators: [
      ["100% household electrification", "Saubhagya saturation"],
      ["LPG connections to all households", "Ujjwala saturation"],
      ["Reliable power supply (>= 20 hrs/day)", "Feeder-level reliability"],
    ],
  },
  {
    name: "Agricultural Practices",
    icon: "🌾",
    weight: 8,
    indicators: [
      ["Soil health cards issued", "All farm households covered"],
      ["Irrigation facility access", ">= 50% cultivable land irrigated"],
      ["Kisan Credit Card coverage", "All eligible farmers covered"],
    ],
  },
  {
    name: "Financial Inclusion",
    icon: "🏦",
    weight: 8,
    indicators: [
      ["Jan Dhan account for every adult", "100% PMJDY coverage"],
      ["Banking touchpoint within 5 km", "Bank/BC/India Post Payments access"],
      ["Enrolment in PMJJBY / PMSBY", ">= 80% eligible adults enrolled"],
      ["Pension coverage (NSAP/APY)", "All eligible beneficiaries covered"],
    ],
  },
  {
    name: "Digitization",
    icon: "📶",
    weight: 7,
    indicators: [
      ["4G/broadband connectivity", "BharatNet / 4G coverage in village"],
      ["Common Service Centre (CSC)", "Functional CSC within village/GP"],
      ["Digital literacy (PMGDISHA)", ">= 1 digitally literate member per household"],
    ],
  },
  {
    name: "Livelihood & Skill Development",
    icon: "🛠️",
    weight: 9,
    indicators: [
      ["SHG coverage of SC households", ">= 80% SC women in SHGs (NRLM)"],
      ["Skill training (DDU-GKY / PMKVY)", "Youth trained & placed"],
      ["MGNREGS job cards", "All demanding households have job cards"],
      ["No household without livelihood source", "At least one earning member each"],
    ],
  },
  {
    name: "Social Security & Empowerment",
    icon: "🛡️",
    weight: 7,
    indicators: [
      ["Aadhaar & ration card saturation", "All residents covered under NFSA"],
      ["Scholarships to SC students", "Pre/Post-matric scholarship saturation"],
      ["No case of untouchability/atrocity pending", "PCR/PoA Act compliance & awareness"],
      ["Community hall / Ambedkar Bhawan", "Functional community infrastructure"],
    ],
  },
];

// --- 24 sample villages (Tamil Nadu) ---------------------------------------
const VILLAGES = [
  { name: "Keelapatti", district: "Karur", block: "Kulithalai", pop: 1620, sc: 940, lat: 10.936, lng: 78.421 },
  { name: "Melur Colony", district: "Karur", block: "Aravakurichi", pop: 980, sc: 610, lat: 10.887, lng: 77.912 },
  { name: "Vellakoil South", district: "Tiruppur", block: "Vellakoil", pop: 2140, sc: 1010, lat: 10.964, lng: 77.718 },
  { name: "Sunnambukulam", district: "Tiruvallur", block: "Gummidipoondi", pop: 1310, sc: 720, lat: 13.412, lng: 80.051 },
  { name: "Athipakkam", district: "Tiruvannamalai", block: "Chengam", pop: 1750, sc: 890, lat: 12.309, lng: 78.792 },
  { name: "Periyakulam Pudur", district: "Theni", block: "Periyakulam", pop: 860, sc: 470, lat: 10.122, lng: 77.547 },
  { name: "Kalladipatti", district: "Madurai", block: "Usilampatti", pop: 1980, sc: 1150, lat: 9.965, lng: 77.786 },
  { name: "Ambedkar Nagar", district: "Madurai", block: "Melur", pop: 1240, sc: 830, lat: 10.032, lng: 78.339 },
  { name: "Thirumangalam East", district: "Villupuram", block: "Gingee", pop: 1540, sc: 700, lat: 12.252, lng: 79.417 },
  { name: "Kanakkankuppam", district: "Cuddalore", block: "Panruti", pop: 2320, sc: 1280, lat: 11.777, lng: 79.552 },
  { name: "Odaipatti", district: "Dindigul", block: "Oddanchatram", pop: 910, sc: 505, lat: 10.489, lng: 77.747 },
  { name: "Semmandapatti", district: "Salem", block: "Attur", pop: 1420, sc: 640, lat: 11.594, lng: 78.601 },
  { name: "Puthur Colony", district: "Salem", block: "Sankari", pop: 1050, sc: 580, lat: 11.474, lng: 77.869 },
  { name: "Vaduganpatti", district: "Erode", block: "Bhavani", pop: 1680, sc: 760, lat: 11.446, lng: 77.682 },
  { name: "Nallur Pudukudi", district: "Thanjavur", block: "Orathanadu", pop: 1890, sc: 1090, lat: 10.628, lng: 79.267 },
  { name: "Alangudi Melmangalam", district: "Pudukkottai", block: "Alangudi", pop: 1130, sc: 615, lat: 10.359, lng: 78.981 },
  { name: "Sithurajapuram", district: "Virudhunagar", block: "Sivakasi", pop: 990, sc: 520, lat: 9.453, lng: 77.802 },
  { name: "Kovilankulam", district: "Virudhunagar", block: "Aruppukkottai", pop: 1470, sc: 810, lat: 9.514, lng: 78.096 },
  { name: "Mela Eral", district: "Thoothukudi", block: "Srivaikuntam", pop: 1260, sc: 690, lat: 8.638, lng: 78.021 },
  { name: "Panagudi North", district: "Tirunelveli", block: "Radhapuram", pop: 2050, sc: 940, lat: 8.302, lng: 77.579 },
  { name: "Veerakeralampudur", district: "Tenkasi", block: "V.K.Pudur", pop: 1720, sc: 830, lat: 8.972, lng: 77.415 },
  { name: "Kondampatti", district: "Coimbatore", block: "Pollachi North", pop: 880, sc: 465, lat: 10.671, lng: 77.021 },
  { name: "Sirumugai Colony", district: "Coimbatore", block: "Mettupalayam", pop: 1340, sc: 745, lat: 11.322, lng: 77.005 },
  { name: "Vengathur", district: "Ranipet", block: "Arcot", pop: 1580, sc: 720, lat: 12.905, lng: 79.318 },
];

// deterministic pseudo-random so seeding is reproducible
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FUNDING = ["PM-AJAY (Gap-filling)", "MGNREGS", "Jal Jeevan Mission", "PMAY-G", "State Scheme (TNRD)", "15th Finance Commission Grant"];

async function main() {
  console.log("Clearing existing data...");
  await prisma.assessment.deleteMany();
  await prisma.indicator.deleteMany();
  await prisma.domain.deleteMany();
  await prisma.village.deleteMany();

  console.log("Seeding domains & indicators...");
  const indicatorIds: { id: number; domainId: number }[] = [];
  for (const d of DOMAINS) {
    const domain = await prisma.domain.create({
      data: { name: d.name, icon: d.icon, weight: d.weight },
    });
    for (const [name, target] of d.indicators) {
      const ind = await prisma.indicator.create({
        data: { name, target, domainId: domain.id },
      });
      indicatorIds.push({ id: ind.id, domainId: domain.id });
    }
  }

  console.log("Seeding villages & need-assessments...");
  let seedNum = 42;
  for (const v of VILLAGES) {
    const rand = mulberry32(seedNum++);
    // village "development level" 0.25–0.98 drives how many indicators are met
    const level = 0.25 + rand() * 0.73;
    const village = await prisma.village.create({
      data: {
        name: v.name,
        state: "Tamil Nadu",
        district: v.district,
        block: v.block,
        totalPopulation: v.pop,
        scPopulation: v.sc,
        latitude: v.lat,
        longitude: v.lng,
        fundsAllocated: Math.round((20 + rand() * 30) * 10) / 10,
        fundsUtilized: 0,
        status: "IDENTIFIED",
      },
    });

    let gapCostTotal = 0;
    let achievedCount = 0;
    for (const ind of indicatorIds) {
      const achieved = rand() < level;
      const estimatedCost = achieved ? 0 : Math.round((2 + rand() * 18) * 10) / 10;
      gapCostTotal += estimatedCost;
      if (achieved) achievedCount++;
      await prisma.assessment.create({
        data: {
          villageId: village.id,
          indicatorId: ind.id,
          achieved,
          estimatedCost,
          gapNote: achieved ? null : "Gap identified during village need-assessment survey",
          fundingSource: achieved ? null : FUNDING[Math.floor(rand() * FUNDING.length)],
        },
      });
    }

    const pct = achievedCount / indicatorIds.length;
    const status =
      pct >= 0.95 ? "DECLARED_ADARSH" : pct >= 0.7 ? "IN_PROGRESS" : pct >= 0.45 ? "VDP_PREPARED" : "IDENTIFIED";
    await prisma.village.update({
      where: { id: village.id },
      data: {
        status,
        fundsUtilized: Math.round(village.fundsAllocated * pct * 10) / 10,
      },
    });
  }

  console.log(`Seeded ${DOMAINS.length} domains, ${indicatorIds.length} indicators, ${VILLAGES.length} villages.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
