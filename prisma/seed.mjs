import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existingProperties = await prisma.property.count();
  if (existingProperties > 0) {
    console.log(`Database already has ${existingProperties} properties. Skipping seed.`);
    return;
  }

  console.log("Seeding Bhopal Estate Co database...");

  // Brokers
  const broker1 = await prisma.broker.create({
    data: {
      name: "Rajesh Sharma",
      company: "MP Industrial Advisors",
      phone: "+91 98260 11223",
      email: "rajesh@mpindustrial.in",
      specialization: "Industrial & Mandideep Plots",
    },
  });

  const broker2 = await prisma.broker.create({
    data: {
      name: "Anita Verma",
      company: "Capital Commercial Realty",
      phone: "+91 98930 44556",
      email: "anita@capitalrealty.in",
      specialization: "Commercial, Office & Retail",
    },
  });

  const broker3 = await prisma.broker.create({
    data: {
      name: "Vikram Patel",
      company: "Central Logistics Properties",
      phone: "+91 94250 77889",
      email: "vikram@centrallogistics.in",
      specialization: "Warehouses & Highway Land",
    },
  });

  // Properties across Bhopal
  const p1 = await prisma.property.create({
    data: {
      title: "Mandideep Sector-B Heavy Industrial Plot",
      category: "Industrial",
      subcategory: "Manufacturing Plot",
      description: "Corner industrial plot in Mandideep Phase-II with 60ft wide approach road, HT power line adjacent, and clear MPIDC leasehold title.",
      status: "Available",
      ownershipType: "Leasehold (MPIDC)",
      source: "Direct Owner",
      state: "Madhya Pradesh",
      district: "Raisen",
      city: "Bhopal",
      locality: "Mandideep Industrial Area",
      address: "Plot 42-B, Sector B, Mandideep Phase II",
      pinCode: "462046",
      lat: 23.0915,
      lng: 77.5152,
      askingPrice: 65000000,
      expectedPrice: 62000000,
      pricePerAcre: 16250000,
      negotiable: true,
      brokeragePct: 2.0,
      totalLandArea: 4.0,
      landAreaUnit: "acres",
      plotDimensions: "350 x 500 ft",
      roadFrontage: 350,
      roadWidth: 60,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: true,
      landUse: "Industrial",
      ownerName: "Suresh Agarwal",
      ownerPhone: "+91 98261 20031",
      brokerId: broker1.id,
    },
  });

  const p2 = await prisma.property.create({
    data: {
      title: "Govindpura Shed & Factory Unit",
      category: "Factories",
      subcategory: "Ready Industrial Shed",
      description: "Operational engineering unit with 28,000 sq ft PEB shed, 250 KVA transformer, overhead EOT crane rails, and office block.",
      status: "Available",
      ownershipType: "Freehold",
      source: "Broker Network",
      state: "Madhya Pradesh",
      district: "Bhopal",
      city: "Bhopal",
      locality: "Govindpura Industrial Estate",
      address: "C-19, Sector G, Govindpura",
      pinCode: "462023",
      lat: 23.2625,
      lng: 77.4565,
      askingPrice: 48000000,
      expectedPrice: 45000000,
      pricePerAcre: 32000000,
      negotiable: true,
      brokeragePct: 1.5,
      totalLandArea: 1.5,
      landAreaUnit: "acres",
      builtUpArea: 28000,
      roadFrontage: 180,
      roadWidth: 45,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: true,
      landUse: "Industrial",
      ownerName: "Mahesh Joshi",
      ownerPhone: "+91 98262 33044",
      brokerId: broker1.id,
    },
  });

  const p3 = await prisma.property.create({
    data: {
      title: "MP Nagar Zone-I Grade-A Office Floor",
      category: "Office",
      subcategory: "Commercial Floorplate",
      description: "Full 4th floor commercial office plate in prime MP Nagar Zone-I with 12 reserved basement parking bays and high-speed elevators.",
      status: "Available",
      ownershipType: "Freehold",
      source: "Direct Owner",
      state: "Madhya Pradesh",
      district: "Bhopal",
      city: "Bhopal",
      locality: "MP Nagar Zone-I",
      address: "118, Prestige Tower, Zone-I, MP Nagar",
      pinCode: "462011",
      lat: 23.2332,
      lng: 77.4343,
      askingPrice: 36000000,
      expectedPrice: 34500000,
      pricePerSqFt: 8000,
      monthlyRent: 285000,
      rentalYield: 9.5,
      negotiable: false,
      brokeragePct: 2.0,
      totalLandArea: 0.1,
      landAreaUnit: "acres",
      builtUpArea: 4500,
      carpetArea: 3850,
      roadWidth: 80,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: true,
      landUse: "Commercial",
      ownerName: "Kiran Malhotra",
      ownerPhone: "+91 98931 55102",
      brokerId: broker2.id,
    },
  });

  const p4 = await prisma.property.create({
    data: {
      title: "NH-46 Misrod Logistics & Cold Warehouse",
      category: "Warehouses",
      subcategory: "Grade-A Warehouse",
      description: "Modern logistics hub on Narmadapuram Road (NH-46) with 8 loading docks, 32ft clear height, fire NOC, and truck turning radius.",
      status: "Available",
      ownershipType: "Freehold",
      source: "Broker Network",
      state: "Madhya Pradesh",
      district: "Bhopal",
      city: "Bhopal",
      locality: "Misrod, Hoshangabad Road",
      address: "Km 14, NH-46, Near Misrod Bypass",
      pinCode: "462026",
      lat: 23.1686,
      lng: 77.4609,
      askingPrice: 82000000,
      expectedPrice: 78000000,
      pricePerAcre: 23428571,
      monthlyRent: 620000,
      rentalYield: 9.0,
      negotiable: true,
      brokeragePct: 1.5,
      totalLandArea: 3.5,
      landAreaUnit: "acres",
      builtUpArea: 65000,
      roadFrontage: 260,
      roadWidth: 120,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: true,
      landUse: "Logistics / Commercial",
      ownerName: "Devendra Singh",
      ownerPhone: "+91 94251 88990",
      brokerId: broker3.id,
    },
  });

  const p5 = await prisma.property.create({
    data: {
      title: "Kolar Road High-Street Retail Corner",
      category: "Retail",
      subcategory: "Showroom Plot",
      description: "High-visibility main Kolar Road showroom plot ideal for automobile dealership, supermarket, or banking flagship branch.",
      status: "Available",
      ownershipType: "Freehold",
      source: "Direct Owner",
      state: "Madhya Pradesh",
      district: "Bhopal",
      city: "Bhopal",
      locality: "Kolar Road",
      address: "Main Kolar Road, Near Banjari Chouraha",
      pinCode: "462042",
      lat: 23.1806,
      lng: 77.4198,
      askingPrice: 55000000,
      expectedPrice: 52000000,
      pricePerSqFt: 11000,
      negotiable: true,
      brokeragePct: 2.0,
      totalLandArea: 0.25,
      landAreaUnit: "acres",
      builtUpArea: 5000,
      roadFrontage: 110,
      roadWidth: 100,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: true,
      landUse: "Commercial",
      ownerName: "Neha Tiwari",
      ownerPhone: "+91 98269 66712",
      brokerId: broker2.id,
    },
  });

  const p6 = await prisma.property.create({
    data: {
      title: "Ayodhya Bypass Commercial Development Land",
      category: "Commercial",
      subcategory: "Mixed-Use Land",
      description: "Clean single-owner commercial land parcel along Ayodhya Bypass with rapid surrounding residential growth.",
      status: "Under Offer",
      ownershipType: "Freehold",
      source: "Broker Network",
      state: "Madhya Pradesh",
      district: "Bhopal",
      city: "Bhopal",
      locality: "Ayodhya Bypass",
      address: "Near Minal Residency Crossing, Ayodhya Bypass",
      pinCode: "462041",
      lat: 23.2794,
      lng: 77.4692,
      askingPrice: 95000000,
      expectedPrice: 90000000,
      pricePerAcre: 38000000,
      negotiable: true,
      brokeragePct: 2.0,
      totalLandArea: 2.5,
      landAreaUnit: "acres",
      roadFrontage: 220,
      roadWidth: 100,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: true,
      landUse: "Commercial",
      ownerName: "Ramesh Dubey",
      ownerPhone: "+91 98260 99001",
      brokerId: broker2.id,
    },
  });

  const p7 = await prisma.property.create({
    data: {
      title: "Ratibad Fertile Agricultural & Farmhouse Estate",
      category: "Agricultural",
      subcategory: "Farmland Parcel",
      description: "Flat fertile agricultural land near Ratibad with borewell irrigation, boundary fencing, and paved road connectivity.",
      status: "Available",
      ownershipType: "Freehold",
      source: "Offline",
      state: "Madhya Pradesh",
      district: "Bhopal",
      city: "Bhopal",
      locality: "Ratibad",
      village: "Ratibad Khurd",
      address: "Khasra 214, Ratibad Main Road",
      pinCode: "462044",
      lat: 23.2145,
      lng: 77.3192,
      askingPrice: 42000000,
      expectedPrice: 39000000,
      pricePerAcre: 3500000,
      negotiable: true,
      brokeragePct: 2.5,
      totalLandArea: 12.0,
      landAreaUnit: "acres",
      roadWidth: 30,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: false,
      landUse: "Agricultural",
      isDiversified: false,
      ownerName: "Hariom Meena",
      ownerPhone: "+91 94256 12304",
      brokerId: broker3.id,
    },
  });

  const p8 = await prisma.property.create({
    data: {
      title: "Bagroda Industrial Expansion Plot",
      category: "Industrial Plots",
      subcategory: "Greenfield Industrial Land",
      description: "Newly developed industrial plot near Bagroda corridor suitable for pharma packaging, food processing, or EV assembly.",
      status: "Available",
      ownershipType: "Freehold",
      source: "Direct Owner",
      state: "Madhya Pradesh",
      district: "Bhopal",
      city: "Bhopal",
      locality: "Bagroda",
      address: "Sector C, Bagroda Industrial Park",
      pinCode: "462026",
      lat: 23.1492,
      lng: 77.5015,
      askingPrice: 31000000,
      expectedPrice: 29500000,
      pricePerAcre: 10333333,
      negotiable: true,
      brokeragePct: 2.0,
      totalLandArea: 3.0,
      landAreaUnit: "acres",
      roadFrontage: 200,
      roadWidth: 60,
      powerAvailable: true,
      waterAvailable: true,
      isVerified: true,
      landUse: "Industrial",
      isDiversified: true,
      ownerName: "Pankaj Saxena",
      ownerPhone: "+91 98264 77661",
      brokerId: broker1.id,
    },
  });

  // Buyers & Requirements
  const b1 = await prisma.buyer.create({
    data: {
      name: "Arvind Kulkarni",
      company: "Deccan Precision Engineering Pvt Ltd",
      phone: "+91 98201 44551",
      email: "arvind@deccanprecision.com",
      industry: "Auto Components Manufacturing",
      type: "Company",
      priority: "High",
      status: "Active",
      requirements: {
        create: [
          {
            category: "Industrial",
            minBudget: 40000000,
            maxBudget: 80000000,
            minArea: 2.5,
            maxArea: 6.0,
            locations: "Mandideep, Bagroda, Govindpura",
            status: "Active",
          },
          {
            category: "Factories",
            minBudget: 35000000,
            maxBudget: 60000000,
            minArea: 1.0,
            maxArea: 3.0,
            locations: "Govindpura, Bhopal",
            status: "Active",
          },
        ],
      },
    },
  });

  const b2 = await prisma.buyer.create({
    data: {
      name: "Priya Deshmukh",
      company: "Apex Supply Chain India",
      phone: "+91 98111 66778",
      email: "priya@apexsupply.in",
      industry: "3PL Logistics & Cold Chain",
      type: "Company",
      priority: "High",
      status: "Active",
      requirements: {
        create: [
          {
            category: "Warehouses",
            minBudget: 50000000,
            maxBudget: 100000000,
            minArea: 2.0,
            maxArea: 5.0,
            locations: "Misrod, Hoshangabad Road, NH-46",
            status: "Active",
          },
        ],
      },
    },
  });

  const b3 = await prisma.buyer.create({
    data: {
      name: "Siddharth Jain",
      company: "Central India Retail Ventures",
      phone: "+91 98265 90012",
      email: "siddharth@cirv.in",
      industry: "Retail & Hospitality",
      type: "Company",
      priority: "Medium",
      status: "Active",
      requirements: {
        create: [
          {
            category: "Retail",
            minBudget: 30000000,
            maxBudget: 70000000,
            minArea: 0.1,
            maxArea: 1.0,
            locations: "Kolar Road, MP Nagar",
            status: "Active",
          },
          {
            category: "Commercial",
            minBudget: 60000000,
            maxBudget: 110000000,
            minArea: 1.5,
            maxArea: 4.0,
            locations: "Ayodhya Bypass, Kolar Road",
            status: "Active",
          },
        ],
      },
    },
  });

  const b4 = await prisma.buyer.create({
    data: {
      name: "Dr. Meera Chaturvedi",
      company: "Vindhya FinTech Labs",
      phone: "+91 99260 33110",
      email: "meera@vindhyafintech.io",
      industry: "IT & Financial Services",
      type: "Company",
      priority: "Medium",
      status: "Active",
      requirements: {
        create: [
          {
            category: "Office",
            minBudget: 25000000,
            maxBudget: 45000000,
            locations: "MP Nagar, Bhopal",
            status: "Active",
          },
        ],
      },
    },
  });

  const b5 = await prisma.buyer.create({
    data: {
      name: "Sanjay Kapoor",
      company: "Kapoor Agro Estates",
      phone: "+91 94250 11902",
      email: "sanjay@kapooragro.in",
      industry: "Agri-Investment",
      type: "Individual",
      priority: "Low",
      status: "Active",
      requirements: {
        create: [
          {
            category: "Agricultural",
            minBudget: 25000000,
            maxBudget: 60000000,
            minArea: 8.0,
            maxArea: 25.0,
            locations: "Ratibad, Bhopal",
            status: "Active",
          },
        ],
      },
    },
  });

  // Deals across pipeline stages
  await prisma.deal.createMany({
    data: [
      {
        propertyId: p1.id,
        buyerId: b1.id,
        stage: "Negotiation",
        value: 62000000,
        expectedComm: 1240000,
        closingDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      },
      {
        propertyId: p4.id,
        buyerId: b2.id,
        stage: "Site Visit",
        value: 80000000,
        expectedComm: 1200000,
        closingDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
      },
      {
        propertyId: p6.id,
        buyerId: b3.id,
        stage: "Due Diligence",
        value: 90000000,
        expectedComm: 1800000,
        closingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
      {
        propertyId: p3.id,
        buyerId: b4.id,
        stage: "New Inquiry",
        value: 35000000,
        expectedComm: 700000,
        closingDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      },
      {
        propertyId: p2.id,
        buyerId: b1.id,
        stage: "Closing",
        value: 46000000,
        expectedComm: 690000,
        closingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      {
        propertyId: p5.id,
        buyerId: b3.id,
        stage: "Closed Won",
        value: 53000000,
        expectedComm: 1060000,
        actualComm: 1060000,
        closingDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
    ],
  });

  // Meetings
  const now = new Date();
  const makeDate = (offsetDays, hour) => {
    const d = new Date(now);
    d.setDate(d.getDate() + offsetDays);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  await prisma.meeting.createMany({
    data: [
      {
        title: "Mandideep Plot Site Inspection — Deccan Precision",
        date: makeDate(1, 11),
        location: "Plot 42-B, Sector B, Mandideep",
        notes: "Verify HT power connection and MPIDC transfer docs.",
        status: "Scheduled",
      },
      {
        title: "Logistics Hub Walkthrough — Apex Supply Chain",
        date: makeDate(2, 15),
        location: "Km 14, NH-46, Misrod",
        notes: "Focus on dock height and fire NOC certificates.",
        status: "Scheduled",
      },
      {
        title: "Ayodhya Bypass Legal Due Diligence Call",
        date: makeDate(4, 16),
        location: "Bhopal Estate Co HQ, MP Nagar",
        notes: "Legal counsel reviewing Khasra chain & title clearance.",
        status: "Scheduled",
      },
      {
        title: "MP Nagar Office Floor Tour — Vindhya FinTech",
        date: makeDate(0, 14),
        location: "Prestige Tower, Zone-I, MP Nagar",
        notes: "Check parking allocation and elevator capacity.",
        status: "Scheduled",
      },
      {
        title: "Q4 Industrial Portfolio Strategy Review",
        date: makeDate(-2, 10),
        location: "Conference Room A",
        notes: "Reviewed Bagroda expansion opportunities.",
        status: "Completed",
      },
    ],
  });

  // Pre-seed a few Matches
  await prisma.match.createMany({
    data: [
      { propertyId: p1.id, buyerId: b1.id, score: 250, status: "Pending" },
      { propertyId: p2.id, buyerId: b1.id, score: 225, status: "Pending" },
      { propertyId: p4.id, buyerId: b2.id, score: 250, status: "Pending" },
      { propertyId: p3.id, buyerId: b4.id, score: 200, status: "Pending" },
      { propertyId: p5.id, buyerId: b3.id, score: 250, status: "Completed" },
      { propertyId: p7.id, buyerId: b5.id, score: 250, status: "Pending" },
      { propertyId: p8.id, buyerId: b1.id, score: 175, status: "Pending" },
    ],
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
