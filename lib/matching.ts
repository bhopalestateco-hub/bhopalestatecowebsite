import { prisma } from "./prisma";
import type { Property, Requirement } from "@prisma/client";

export interface MatchResult {
  propertyId: string;
  score: number;
  maxPossibleScore: number;
  matchPercentage: number;
  categoryMatch: boolean;
  budgetMatch: boolean;
  areaMatch: boolean;
  locationMatch: boolean;
  property: {
    id: string;
    title: string;
    category: string;
    status: string;
    askingPrice: number | null;
    totalLandArea: number | null;
    landAreaUnit: string | null;
    city: string | null;
    locality: string | null;
    lat: number | null;
    lng: number | null;
    broker: { id: string; name: string } | null;
  };
}

export function evaluateMatch(property: Property, requirement: Requirement) {
  let score = 0;
  let maxScore = 100; // Category is always evaluated

  const propCat = (property.category || "").toLowerCase();
  const reqCat = (requirement.category || "").toLowerCase();
  const categoryMatch =
    Boolean(reqCat) &&
    (propCat === reqCat || propCat.includes(reqCat) || reqCat.includes(propCat));
  if (categoryMatch) score += 100;

  let budgetMatch = false;
  if (requirement.minBudget !== null || requirement.maxBudget !== null) {
    maxScore += 50;
    const price = property.askingPrice;
    if (price !== null) {
      const aboveMin = requirement.minBudget === null || price >= requirement.minBudget;
      const belowMax = requirement.maxBudget === null || price <= requirement.maxBudget;
      if (aboveMin && belowMax) {
        score += 50;
        budgetMatch = true;
      } else if (
        (requirement.minBudget !== null && price >= requirement.minBudget * 0.85 && belowMax) ||
        (requirement.maxBudget !== null && price <= requirement.maxBudget * 1.15 && aboveMin)
      ) {
        score += 25;
      }
    }
  } else {
    budgetMatch = true;
  }

  let areaMatch = false;
  if (requirement.minArea !== null || requirement.maxArea !== null) {
    maxScore += 50;
    const area = property.totalLandArea;
    if (area !== null) {
      const aboveMin = requirement.minArea === null || area >= requirement.minArea;
      const belowMax = requirement.maxArea === null || area <= requirement.maxArea;
      if (aboveMin && belowMax) {
        score += 50;
        areaMatch = true;
      } else if (
        (requirement.minArea !== null && area >= requirement.minArea * 0.8 && belowMax) ||
        (requirement.maxArea !== null && area <= requirement.maxArea * 1.2 && aboveMin)
      ) {
        score += 25;
      }
    }
  } else {
    areaMatch = true;
  }

  let locationMatch = false;
  if (requirement.locations && requirement.locations.trim().length > 0) {
    maxScore += 50;
    const locs = requirement.locations
      .toLowerCase()
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean);
    const haystack = [property.city, property.locality, property.district, property.state, property.address]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    locationMatch = locs.some((loc) => haystack.includes(loc));
    if (locationMatch) score += 50;
  } else {
    locationMatch = true;
  }

  const matchPercentage = Math.min(100, Math.round((score / maxScore) * 100));

  return {
    score,
    maxPossibleScore: maxScore,
    matchPercentage,
    categoryMatch,
    budgetMatch,
    areaMatch,
    locationMatch,
  };
}

export async function findMatchesForBuyer(buyerId: string): Promise<MatchResult[]> {
  const buyer = await prisma.buyer.findUnique({
    where: { id: buyerId },
    include: { requirements: true },
  });

  if (!buyer || buyer.requirements.length === 0) {
    return [];
  }

  const properties = await prisma.property.findMany({
    where: { status: "Available" },
    include: { broker: { select: { id: true, name: true } } },
  });

  const matches: MatchResult[] = [];

  for (const property of properties) {
    let bestEval = evaluateMatch(property, buyer.requirements[0]);
    for (let i = 1; i < buyer.requirements.length; i++) {
      const candidate = evaluateMatch(property, buyer.requirements[i]);
      if (candidate.matchPercentage > bestEval.matchPercentage || candidate.score > bestEval.score) {
        bestEval = candidate;
      }
    }

    if (bestEval.score > 0) {
      matches.push({
        propertyId: property.id,
        ...bestEval,
        property: {
          id: property.id,
          title: property.title,
          category: property.category,
          status: property.status,
          askingPrice: property.askingPrice,
          totalLandArea: property.totalLandArea,
          landAreaUnit: property.landAreaUnit,
          city: property.city,
          locality: property.locality,
          lat: property.lat,
          lng: property.lng,
          broker: property.broker,
        },
      });
    }
  }

  return matches
    .sort((a, b) => b.matchPercentage - a.matchPercentage || b.score - a.score)
    .slice(0, 25);
}

export async function findMatchingBuyersForProperty(propertyId: string) {
  const property = await prisma.property.findUnique({ where: { id: propertyId } });
  if (!property) return [];

  const buyers = await prisma.buyer.findMany({
    where: { status: "Active" },
    include: { requirements: true },
  });

  const results = [];
  for (const buyer of buyers) {
    if (buyer.requirements.length === 0) continue;
    let bestEval = evaluateMatch(property, buyer.requirements[0]);
    for (let i = 1; i < buyer.requirements.length; i++) {
      const candidate = evaluateMatch(property, buyer.requirements[i]);
      if (candidate.matchPercentage > bestEval.matchPercentage || candidate.score > bestEval.score) {
        bestEval = candidate;
      }
    }
    if (bestEval.score > 0) {
      results.push({
        buyerId: buyer.id,
        name: buyer.name,
        company: buyer.company,
        priority: buyer.priority,
        phone: buyer.phone,
        email: buyer.email,
        ...bestEval,
      });
    }
  }

  return results.sort((a, b) => b.matchPercentage - a.matchPercentage || b.score - a.score);
}

export async function updatePropertyMatches(): Promise<void> {
  const [buyers, properties] = await Promise.all([
    prisma.buyer.findMany({
      where: { status: "Active" },
      include: { requirements: true },
    }),
    prisma.property.findMany({
      where: { status: "Available" },
    }),
  ]);

  for (const buyer of buyers) {
    if (buyer.requirements.length === 0) continue;
    for (const property of properties) {
      let bestScore = 0;
      for (const req of buyer.requirements) {
        const res = evaluateMatch(property, req);
        if (res.score > bestScore) bestScore = res.score;
      }
      if (bestScore > 0) {
        await prisma.match.upsert({
          where: {
            propertyId_buyerId: { propertyId: property.id, buyerId: buyer.id },
          },
          update: { score: bestScore },
          create: {
            propertyId: property.id,
            buyerId: buyer.id,
            score: bestScore,
            status: "Pending",
          },
        });
      }
    }
  }
}
