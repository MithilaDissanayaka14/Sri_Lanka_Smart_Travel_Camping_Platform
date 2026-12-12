import { randomUUID } from 'node:crypto';
import { Prisma, PrismaClient } from '@prisma/client';
import { CAMPING_SITE_SEEDS } from './seed-data/camping-sites';
import { CATEGORY_SEEDS } from './seed-data/categories';
import { DESTINATION_SEEDS } from './seed-data/destinations';
import { RESPONSIBLE_TOURISM_SEEDS } from './seed-data/responsible-tourism';

const prisma = new PrismaClient();

async function seedCategories(): Promise<Map<string, string>> {
  const categoryMap = new Map<string, string>();

  for (const cat of CATEGORY_SEEDS) {
    const existing = await prisma.category.findUnique({ where: { slug: cat.slug } });
    if (existing) {
      categoryMap.set(cat.slug, existing.id);
      continue;
    }

    const created = await prisma.category.create({
      data: {
        id: randomUUID(),
        slug: cat.slug,
        nameEn: cat.nameEn,
        nameSi: cat.nameSi,
        descriptionEn: cat.descriptionEn,
        descriptionSi: cat.descriptionSi,
        iconKey: cat.iconKey,
        targetRoute: cat.targetRoute,
        displayOrder: cat.displayOrder,
        isActive: true,
      },
    });
    categoryMap.set(cat.slug, created.id);
  }

  return categoryMap;
}

async function seedDestinations(categoryMap: Map<string, string>): Promise<number> {
  let createdCount = 0;
  const now = new Date();

  for (const dest of DESTINATION_SEEDS) {
    const categoryId = categoryMap.get(dest.categorySlug) ?? null;

    const record = await prisma.destination.upsert({
      where: { slug: dest.slug },
      // Do not overwrite admin-edited content, moderation status, or visibility on re-seed.
      update: {},
      create: {
        id: randomUUID(),
        slug: dest.slug,
        nameEn: dest.nameEn,
        nameSi: dest.nameSi,
        districtEn: dest.districtEn,
        districtSi: dest.districtSi,
        provinceEn: dest.provinceEn,
        shortDescEn: dest.shortDescEn,
        shortDescSi: dest.shortDescSi,
        kind: dest.kind,
        categoryId,
        latitude: dest.latitude,
        longitude: dest.longitude,
        coordinatePrecision: dest.coordinatePrecision,
        visitingGuidanceEn: dest.visitingGuidanceEn,
        visitingGuidanceSi: dest.visitingGuidanceSi,
        moderationStatus: dest.moderationStatus,
        operationalStatus: dest.operationalStatus,
        visibility: dest.visibility,
        verificationStatus: dest.verificationStatus,
        sourceName: dest.sourceName,
        sourceUrl: dest.sourceUrl,
        dateChecked: now,
        lastVerifiedAt: dest.verificationStatus === 'OFFICIALLY_VERIFIED' ? now : null,
        provenanceNotes: dest.provenanceNotes,
        isFeatured: dest.isFeatured,
        featuredOrder: dest.featuredOrder,
        isMapFeatured: dest.isMapFeatured,
      },
    });

    if (record.createdAt.getTime() >= now.getTime() - 2000) {
      createdCount += 1;
    }

    // Backfill PostGIS geography(Point, 4326) safely only when NULL
    await prisma.$executeRaw(
      Prisma.sql`
        UPDATE "destinations"
        SET "location" = ST_SetSRID(ST_MakePoint("longitude", "latitude"), 4326)::geography
        WHERE "id" = ${record.id}::uuid AND "location" IS NULL
      `,
    );
  }

  return createdCount;
}

async function seedCampingSites(): Promise<number> {
  let createdCount = 0;
  const now = new Date();

  for (const site of CAMPING_SITE_SEEDS) {
    const record = await prisma.campingSite.upsert({
      where: { slug: site.slug },
      update: {},
      create: {
        id: randomUUID(),
        slug: site.slug,
        nameEn: site.nameEn,
        nameSi: site.nameSi,
        areaEn: site.areaEn,
        areaSi: site.areaSi,
        districtEn: site.districtEn,
        districtSi: site.districtSi,
        shortDescEn: site.shortDescEn,
        shortDescSi: site.shortDescSi,
        campingCategory: site.campingCategory,
        authorityName: site.authorityName,
        permitRequired: site.permitRequired,
        permitSummaryEn: site.permitSummaryEn,
        permitSummarySi: site.permitSummarySi,
        priceAmount: site.priceAmount,
        priceCurrency: site.priceCurrency,
        priceNoteEn: site.priceNoteEn,
        priceNoteSi: site.priceNoteSi,
        facilities: site.facilities,
        latitude: site.latitude,
        longitude: site.longitude,
        suppressExactCoords: site.suppressExactCoords,
        coordinatePrecision: site.coordinatePrecision,
        moderationStatus: site.moderationStatus,
        operationalStatus: site.operationalStatus,
        visibility: site.visibility,
        verificationStatus: site.verificationStatus,
        sourceName: site.sourceName,
        sourceUrl: site.sourceUrl,
        dateChecked: now,
        lastVerifiedAt: site.verificationStatus === 'OFFICIALLY_VERIFIED' ? now : null,
        provenanceNotes: site.provenanceNotes,
        isFeatured: site.isFeatured,
        featuredOrder: site.featuredOrder,
        isMapFeatured: site.isMapFeatured,
      },
    });

    if (record.createdAt.getTime() >= now.getTime() - 2000) {
      createdCount += 1;
    }

    if (site.latitude !== null && site.longitude !== null) {
      await prisma.$executeRaw(
        Prisma.sql`
          UPDATE "camping_sites"
          SET "location" = ST_SetSRID(ST_MakePoint("longitude", "latitude"), 4326)::geography
          WHERE "id" = ${record.id}::uuid
            AND "location" IS NULL
            AND "latitude" IS NOT NULL
            AND "longitude" IS NOT NULL
        `,
      );
    }
  }

  return createdCount;
}

async function seedResponsibleTourismTips(): Promise<number> {
  let createdCount = 0;
  const now = new Date();

  for (const tip of RESPONSIBLE_TOURISM_SEEDS) {
    const existing = await prisma.responsibleTourismTip.findUnique({ where: { slug: tip.slug } });
    if (existing) {
      continue;
    }

    await prisma.responsibleTourismTip.create({
      data: {
        id: randomUUID(),
        slug: tip.slug,
        titleEn: tip.titleEn,
        titleSi: tip.titleSi,
        summaryEn: tip.summaryEn,
        summarySi: tip.summarySi,
        category: tip.category,
        iconKey: tip.iconKey,
        targetRoute: tip.targetRoute,
        displayOrder: tip.displayOrder,
        isActive: true,
        sourceName: tip.sourceName,
        sourceUrl: tip.sourceUrl,
        publishedAt: now,
      },
    });
    createdCount += 1;
  }

  return createdCount;
}

async function main(): Promise<void> {
  const categoryMap = await seedCategories();
  const destCreated = await seedDestinations(categoryMap);
  const campCreated = await seedCampingSites();
  const tipsCreated = await seedResponsibleTourismTips();

  const [catTotal, destTotal, campTotal, tipTotal] = await Promise.all([
    prisma.category.count(),
    prisma.destination.count(),
    prisma.campingSite.count(),
    prisma.responsibleTourismTip.count(),
  ]);

  console.log('Seed completed safely (idempotent upsert):');
  console.log(`- Categories: ${catTotal} total`);
  console.log(`- Destinations: ${destTotal} total (${destCreated} inserted in this run)`);
  console.log(`- Camping Sites: ${campTotal} total (${campCreated} inserted in this run)`);
  console.log(`- Responsible Tips: ${tipTotal} total (${tipsCreated} inserted in this run)`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

