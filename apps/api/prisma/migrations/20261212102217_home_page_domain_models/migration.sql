-- CreateEnum
CREATE TYPE "ModerationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "OperationalStatus" AS ENUM ('ACTIVE', 'TEMPORARILY_CLOSED', 'PERMANENTLY_CLOSED');

-- CreateEnum
CREATE TYPE "VisibilityStatus" AS ENUM ('PUBLIC', 'RESTRICTED', 'PROTECTED_SENSITIVE', 'PRIVATE');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('OFFICIALLY_VERIFIED', 'COMMUNITY_REPORTED', 'ESTIMATED', 'OUTDATED', 'UNVERIFIED');

-- CreateEnum
CREATE TYPE "CoordinatePrecision" AS ENUM ('EXACT_PUBLIC', 'APPROXIMATE');

-- CreateEnum
CREATE TYPE "DestinationKind" AS ENUM ('DESTINATION', 'ATTRACTION');

-- CreateEnum
CREATE TYPE "CampingCategory" AS ENUM ('FREE', 'PAID', 'GOVERNMENT_NATIONAL_PARK', 'PRIVATE');

-- CreateEnum
CREATE TYPE "MediaEntityType" AS ENUM ('DESTINATION', 'CAMPING_SITE', 'RESPONSIBLE_TIP');

-- CreateEnum
CREATE TYPE "MediaResourceKind" AS ENUM ('IMAGE', 'VIDEO');

-- CreateEnum
CREATE TYPE "IntelligenceType" AS ENUM ('WEATHER', 'ROAD_CONDITION', 'CROWD_LEVEL', 'NETWORK_COVERAGE', 'SAFETY_ALERT');

-- AlterTable
ALTER TABLE "refresh_tokens" ALTER COLUMN "id" DROP DEFAULT;

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "id" DROP DEFAULT;

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "name_en" VARCHAR(120) NOT NULL,
    "name_si" VARCHAR(120) NOT NULL,
    "description_en" VARCHAR(280) NOT NULL,
    "description_si" VARCHAR(280) NOT NULL,
    "icon_key" VARCHAR(50) NOT NULL,
    "target_route" VARCHAR(160) NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "destinations" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "name_en" VARCHAR(160) NOT NULL,
    "name_si" VARCHAR(160) NOT NULL,
    "district_en" VARCHAR(100) NOT NULL,
    "district_si" VARCHAR(100) NOT NULL,
    "province_en" VARCHAR(100),
    "short_desc_en" VARCHAR(360) NOT NULL,
    "short_desc_si" VARCHAR(360) NOT NULL,
    "kind" "DestinationKind" NOT NULL DEFAULT 'DESTINATION',
    "category_id" UUID,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "location" geography(Point, 4326),
    "coordinate_precision" "CoordinatePrecision" NOT NULL DEFAULT 'EXACT_PUBLIC',
    "visiting_guidance_en" VARCHAR(280),
    "visiting_guidance_si" VARCHAR(280),
    "moderation_status" "ModerationStatus" NOT NULL DEFAULT 'PENDING',
    "operational_status" "OperationalStatus" NOT NULL DEFAULT 'ACTIVE',
    "visibility" "VisibilityStatus" NOT NULL DEFAULT 'PUBLIC',
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "source_name" VARCHAR(180),
    "source_url" VARCHAR(500),
    "date_checked" TIMESTAMPTZ(6),
    "last_verified_at" TIMESTAMPTZ(6),
    "provenance_notes" VARCHAR(600),
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "featured_order" INTEGER NOT NULL DEFAULT 0,
    "is_map_featured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "destinations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "camping_sites" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "name_en" VARCHAR(160) NOT NULL,
    "name_si" VARCHAR(160) NOT NULL,
    "area_en" VARCHAR(120) NOT NULL,
    "area_si" VARCHAR(120) NOT NULL,
    "district_en" VARCHAR(100) NOT NULL,
    "district_si" VARCHAR(100) NOT NULL,
    "short_desc_en" VARCHAR(360) NOT NULL,
    "short_desc_si" VARCHAR(360) NOT NULL,
    "camping_category" "CampingCategory" NOT NULL,
    "authority_name" VARCHAR(180),
    "permit_required" BOOLEAN NOT NULL DEFAULT true,
    "permit_summary_en" VARCHAR(280),
    "permit_summary_si" VARCHAR(280),
    "price_amount" DECIMAL(10,2),
    "price_currency" VARCHAR(10),
    "price_note_en" VARCHAR(200),
    "price_note_si" VARCHAR(200),
    "facilities" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "location" geography(Point, 4326),
    "suppress_exact_coords" BOOLEAN NOT NULL DEFAULT false,
    "coordinate_precision" "CoordinatePrecision" NOT NULL DEFAULT 'APPROXIMATE',
    "moderation_status" "ModerationStatus" NOT NULL DEFAULT 'PENDING',
    "operational_status" "OperationalStatus" NOT NULL DEFAULT 'ACTIVE',
    "visibility" "VisibilityStatus" NOT NULL DEFAULT 'PUBLIC',
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "source_name" VARCHAR(180),
    "source_url" VARCHAR(500),
    "date_checked" TIMESTAMPTZ(6),
    "last_verified_at" TIMESTAMPTZ(6),
    "provenance_notes" VARCHAR(600),
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "featured_order" INTEGER NOT NULL DEFAULT 0,
    "is_map_featured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "camping_sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "entity_type" "MediaEntityType" NOT NULL,
    "entity_id" UUID NOT NULL,
    "destination_id" UUID,
    "camping_site_id" UUID,
    "provider" VARCHAR(40) NOT NULL DEFAULT 'CLOUDINARY',
    "public_id" VARCHAR(255) NOT NULL,
    "secure_url" VARCHAR(600) NOT NULL,
    "resource_type" "MediaResourceKind" NOT NULL DEFAULT 'IMAGE',
    "format" VARCHAR(20),
    "width" INTEGER,
    "height" INTEGER,
    "bytes" INTEGER,
    "alt_text_en" VARCHAR(240) NOT NULL,
    "alt_text_si" VARCHAR(240),
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "moderation_status" "ModerationStatus" NOT NULL DEFAULT 'APPROVED',
    "uploaded_by_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "responsible_tourism_tips" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "title_en" VARCHAR(120) NOT NULL,
    "title_si" VARCHAR(120) NOT NULL,
    "summary_en" VARCHAR(320) NOT NULL,
    "summary_si" VARCHAR(320) NOT NULL,
    "category" VARCHAR(60) NOT NULL,
    "icon_key" VARCHAR(50) NOT NULL,
    "target_route" VARCHAR(160) NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "source_name" VARCHAR(180),
    "source_url" VARCHAR(500),
    "published_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "responsible_tourism_tips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "travel_intelligence_records" (
    "id" UUID NOT NULL,
    "type" "IntelligenceType" NOT NULL,
    "title_en" VARCHAR(140) NOT NULL,
    "title_si" VARCHAR(140) NOT NULL,
    "summary_en" VARCHAR(320) NOT NULL,
    "summary_si" VARCHAR(320) NOT NULL,
    "geographic_scope" VARCHAR(120) NOT NULL,
    "source_name" VARCHAR(180),
    "source_url" VARCHAR(500),
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "observed_at" TIMESTAMPTZ(6),
    "valid_until" TIMESTAMPTZ(6),
    "target_route" VARCHAR(160) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "travel_intelligence_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE INDEX "categories_is_active_display_order_idx" ON "categories"("is_active", "display_order");

-- CreateIndex
CREATE UNIQUE INDEX "destinations_slug_key" ON "destinations"("slug");

-- CreateIndex
CREATE INDEX "destinations_public_featured_idx" ON "destinations"("moderation_status", "operational_status", "visibility", "is_featured", "featured_order");

-- CreateIndex
CREATE INDEX "destinations_public_map_idx" ON "destinations"("moderation_status", "operational_status", "visibility", "is_map_featured");

-- CreateIndex
CREATE INDEX "destinations_category_id_idx" ON "destinations"("category_id");

-- CreateIndex
CREATE INDEX "destinations_name_en_idx" ON "destinations"("name_en");

-- CreateIndex
CREATE UNIQUE INDEX "camping_sites_slug_key" ON "camping_sites"("slug");

-- CreateIndex
CREATE INDEX "camping_sites_public_featured_idx" ON "camping_sites"("moderation_status", "operational_status", "visibility", "is_featured", "featured_order");

-- CreateIndex
CREATE INDEX "camping_sites_camping_category_idx" ON "camping_sites"("camping_category");

-- CreateIndex
CREATE INDEX "camping_sites_name_en_idx" ON "camping_sites"("name_en");

-- CreateIndex
CREATE INDEX "media_assets_entity_type_entity_id_is_primary_moderation_st_idx" ON "media_assets"("entity_type", "entity_id", "is_primary", "moderation_status");

-- CreateIndex
CREATE INDEX "media_assets_destination_id_idx" ON "media_assets"("destination_id");

-- CreateIndex
CREATE INDEX "media_assets_camping_site_id_idx" ON "media_assets"("camping_site_id");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_provider_public_id_key" ON "media_assets"("provider", "public_id");

-- CreateIndex
CREATE UNIQUE INDEX "responsible_tourism_tips_slug_key" ON "responsible_tourism_tips"("slug");

-- CreateIndex
CREATE INDEX "responsible_tourism_tips_is_active_display_order_idx" ON "responsible_tourism_tips"("is_active", "display_order");

-- CreateIndex
CREATE INDEX "travel_intelligence_records_is_active_type_valid_until_idx" ON "travel_intelligence_records"("is_active", "type", "valid_until");

-- AddForeignKey
ALTER TABLE "destinations" ADD CONSTRAINT "destinations_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_camping_site_id_fkey" FOREIGN KEY ("camping_site_id") REFERENCES "camping_sites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- PostGIS GIST spatial indexes
CREATE INDEX "destinations_location_gist_idx" ON "destinations" USING GIST ("location");
CREATE INDEX "camping_sites_location_gist_idx" ON "camping_sites" USING GIST ("location");

-- Coordinate & price integrity constraints
ALTER TABLE "destinations"
  ADD CONSTRAINT "destinations_lat_range_chk" CHECK ("latitude" >= -90 AND "latitude" <= 90),
  ADD CONSTRAINT "destinations_lng_range_chk" CHECK ("longitude" >= -180 AND "longitude" <= 180);

ALTER TABLE "camping_sites"
  ADD CONSTRAINT "camping_sites_lat_range_chk" CHECK ("latitude" IS NULL OR ("latitude" >= -90 AND "latitude" <= 90)),
  ADD CONSTRAINT "camping_sites_lng_range_chk" CHECK ("longitude" IS NULL OR ("longitude" >= -180 AND "longitude" <= 180)),
  ADD CONSTRAINT "camping_sites_price_non_neg_chk" CHECK ("price_amount" IS NULL OR "price_amount" >= 0);
