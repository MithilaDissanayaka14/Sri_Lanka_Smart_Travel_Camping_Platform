-- CreateEnum
CREATE TYPE "NearbyServiceCategory" AS ENUM ('FUEL_STATION', 'ACCOMMODATION', 'VEHICLE_REPAIR', 'TYRE_BATTERY', 'RESTAURANT_CAFE', 'HOSPITAL', 'PHARMACY', 'ATM', 'SUPERMARKET');

-- CreateEnum
CREATE TYPE "NearbyPlaceSourceType" AS ENUM ('PLATFORM_CURATED', 'ADMIN_SUBMITTED');

-- CreateEnum
CREATE TYPE "NearbyPlaceReportReason" AS ENUM ('WRONG_LOCATION', 'CLOSED_BUSINESS', 'INCORRECT_DETAILS', 'DUPLICATE', 'OTHER');

-- AlterEnum
ALTER TYPE "MediaEntityType" ADD VALUE 'NEARBY_PLACE';

-- AlterTable
ALTER TABLE "media_assets" ADD COLUMN     "nearby_place_id" UUID;

-- CreateTable
CREATE TABLE "nearby_places" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "name_en" VARCHAR(160) NOT NULL,
    "name_si" VARCHAR(160) NOT NULL,
    "category" "NearbyServiceCategory" NOT NULL,
    "short_desc_en" VARCHAR(360),
    "short_desc_si" VARCHAR(360),
    "address_en" VARCHAR(240),
    "address_si" VARCHAR(240),
    "district_en" VARCHAR(100) NOT NULL,
    "district_si" VARCHAR(100) NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "location" geography(Point, 4326),
    "public_phone" VARCHAR(40),
    "website_url" VARCHAR(500),
    "opening_hours_text" VARCHAR(240),
    "source_type" "NearbyPlaceSourceType" NOT NULL DEFAULT 'ADMIN_SUBMITTED',
    "moderation_status" "ModerationStatus" NOT NULL DEFAULT 'PENDING',
    "operational_status" "OperationalStatus" NOT NULL DEFAULT 'ACTIVE',
    "visibility" "VisibilityStatus" NOT NULL DEFAULT 'PUBLIC',
    "verification_status" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "source_name" VARCHAR(180),
    "source_url" VARCHAR(500),
    "date_checked" TIMESTAMPTZ(6),
    "last_verified_at" TIMESTAMPTZ(6),
    "provenance_notes" VARCHAR(600),
    "created_by_id" UUID,
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMPTZ(6),
    "rejection_reason" VARCHAR(500),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "nearby_places_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "destination_nearby_places" (
    "id" UUID NOT NULL,
    "destination_id" UUID NOT NULL,
    "nearby_place_id" UUID NOT NULL,
    "notes" VARCHAR(280),
    "created_by_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "destination_nearby_places_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nearby_place_reports" (
    "id" UUID NOT NULL,
    "nearby_place_id" UUID NOT NULL,
    "reporter_user_id" UUID,
    "reason" "NearbyPlaceReportReason" NOT NULL,
    "comment" VARCHAR(600) NOT NULL,
    "moderation_state" "ReviewModerationState" NOT NULL DEFAULT 'PENDING',
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMPTZ(6),
    "decision_reason" VARCHAR(500),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "nearby_place_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "nearby_places_slug_key" ON "nearby_places"("slug");

-- CreateIndex
CREATE INDEX "nearby_places_public_cat_idx" ON "nearby_places"("moderation_status", "operational_status", "visibility", "category");

-- CreateIndex
CREATE INDEX "nearby_places_moderation_status_created_at_idx" ON "nearby_places"("moderation_status", "created_at");

-- CreateIndex
CREATE INDEX "nearby_places_district_en_idx" ON "nearby_places"("district_en");

-- CreateIndex
CREATE INDEX "nearby_places_name_en_idx" ON "nearby_places"("name_en");

-- CreateIndex
CREATE INDEX "destination_nearby_places_destination_id_idx" ON "destination_nearby_places"("destination_id");

-- CreateIndex
CREATE INDEX "destination_nearby_places_nearby_place_id_idx" ON "destination_nearby_places"("nearby_place_id");

-- CreateIndex
CREATE UNIQUE INDEX "destination_nearby_places_destination_id_nearby_place_id_key" ON "destination_nearby_places"("destination_id", "nearby_place_id");

-- CreateIndex
CREATE INDEX "nearby_place_reports_nearby_place_id_moderation_state_idx" ON "nearby_place_reports"("nearby_place_id", "moderation_state");

-- CreateIndex
CREATE INDEX "nearby_place_reports_moderation_state_created_at_idx" ON "nearby_place_reports"("moderation_state", "created_at");

-- CreateIndex
CREATE INDEX "media_assets_nearby_place_id_idx" ON "media_assets"("nearby_place_id");

-- AddForeignKey
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_nearby_place_id_fkey" FOREIGN KEY ("nearby_place_id") REFERENCES "nearby_places"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destination_nearby_places" ADD CONSTRAINT "destination_nearby_places_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destination_nearby_places" ADD CONSTRAINT "destination_nearby_places_nearby_place_id_fkey" FOREIGN KEY ("nearby_place_id") REFERENCES "nearby_places"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nearby_place_reports" ADD CONSTRAINT "nearby_place_reports_nearby_place_id_fkey" FOREIGN KEY ("nearby_place_id") REFERENCES "nearby_places"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- PostGIS GIST spatial index
CREATE INDEX "nearby_places_location_gist_idx" ON "nearby_places" USING GIST ("location");

-- Coordinate integrity constraints
ALTER TABLE "nearby_places"
  ADD CONSTRAINT "nearby_places_lat_range_chk" CHECK ("latitude" >= -90 AND "latitude" <= 90),
  ADD CONSTRAINT "nearby_places_lng_range_chk" CHECK ("longitude" >= -180 AND "longitude" <= 180);
