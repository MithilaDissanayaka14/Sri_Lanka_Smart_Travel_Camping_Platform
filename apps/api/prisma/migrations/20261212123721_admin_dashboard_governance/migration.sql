-- CreateEnum
CREATE TYPE "SubmissionTargetType" AS ENUM ('DESTINATION', 'CAMPING_SITE');

-- CreateEnum
CREATE TYPE "ReviewModerationState" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'HIDDEN');

-- AlterTable
ALTER TABLE "camping_sites" ADD COLUMN     "rejection_reason" VARCHAR(500),
ADD COLUMN     "reviewed_at" TIMESTAMPTZ(6),
ADD COLUMN     "reviewed_by_id" UUID;

-- AlterTable
ALTER TABLE "destinations" ADD COLUMN     "rejection_reason" VARCHAR(500),
ADD COLUMN     "reviewed_at" TIMESTAMPTZ(6),
ADD COLUMN     "reviewed_by_id" UUID;

-- CreateTable
CREATE TABLE "admin_audit_logs" (
    "id" UUID NOT NULL,
    "actor_user_id" UUID,
    "actor_email" VARCHAR(255),
    "action" VARCHAR(80) NOT NULL,
    "entity_type" VARCHAR(60) NOT NULL,
    "entity_id" VARCHAR(120) NOT NULL,
    "summary" VARCHAR(320) NOT NULL,
    "changes_before" JSONB,
    "changes_after" JSONB,
    "request_ip" VARCHAR(64),
    "user_agent" VARCHAR(255),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_submissions" (
    "id" UUID NOT NULL,
    "entity_type" "SubmissionTargetType" NOT NULL,
    "target_entity_id" UUID,
    "title_en" VARCHAR(160) NOT NULL,
    "title_si" VARCHAR(160),
    "district_en" VARCHAR(100) NOT NULL,
    "submitter_name" VARCHAR(120),
    "submitter_email" VARCHAR(255),
    "submitted_by_id" UUID,
    "proposed_payload" JSONB NOT NULL,
    "evidence_url" VARCHAR(500),
    "submitter_notes" VARCHAR(600),
    "status" "ModerationStatus" NOT NULL DEFAULT 'PENDING',
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMPTZ(6),
    "decision_reason" VARCHAR(500),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "content_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_moderation_items" (
    "id" UUID NOT NULL,
    "target_type" "SubmissionTargetType" NOT NULL,
    "target_id" UUID NOT NULL,
    "target_name" VARCHAR(160) NOT NULL,
    "author_name" VARCHAR(120) NOT NULL,
    "rating" INTEGER,
    "comment" VARCHAR(1000) NOT NULL,
    "flag_reason" VARCHAR(320),
    "is_report" BOOLEAN NOT NULL DEFAULT false,
    "moderation_state" "ReviewModerationState" NOT NULL DEFAULT 'PENDING',
    "reviewed_by_id" UUID,
    "reviewed_at" TIMESTAMPTZ(6),
    "decision_reason" VARCHAR(500),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "review_moderation_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_announcements" (
    "id" UUID NOT NULL,
    "title_en" VARCHAR(160) NOT NULL,
    "title_si" VARCHAR(160) NOT NULL,
    "body_en" VARCHAR(600) NOT NULL,
    "body_si" VARCHAR(600) NOT NULL,
    "severity" VARCHAR(30) NOT NULL DEFAULT 'INFO',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "starts_at" TIMESTAMPTZ(6),
    "ends_at" TIMESTAMPTZ(6),
    "created_by_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "platform_announcements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "admin_audit_logs_created_at_idx" ON "admin_audit_logs"("created_at");

-- CreateIndex
CREATE INDEX "admin_audit_logs_actor_user_id_created_at_idx" ON "admin_audit_logs"("actor_user_id", "created_at");

-- CreateIndex
CREATE INDEX "admin_audit_logs_entity_type_entity_id_idx" ON "admin_audit_logs"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "admin_audit_logs_action_idx" ON "admin_audit_logs"("action");

-- CreateIndex
CREATE INDEX "content_submissions_status_created_at_idx" ON "content_submissions"("status", "created_at");

-- CreateIndex
CREATE INDEX "content_submissions_entity_type_status_idx" ON "content_submissions"("entity_type", "status");

-- CreateIndex
CREATE INDEX "review_moderation_items_moderation_state_created_at_idx" ON "review_moderation_items"("moderation_state", "created_at");

-- CreateIndex
CREATE INDEX "review_moderation_items_is_report_moderation_state_idx" ON "review_moderation_items"("is_report", "moderation_state");

-- CreateIndex
CREATE INDEX "platform_announcements_is_active_created_at_idx" ON "platform_announcements"("is_active", "created_at");

-- CreateIndex
CREATE INDEX "camping_sites_moderation_status_created_at_idx" ON "camping_sites"("moderation_status", "created_at");

-- CreateIndex
CREATE INDEX "destinations_moderation_status_created_at_idx" ON "destinations"("moderation_status", "created_at");

-- AddForeignKey
ALTER TABLE "admin_audit_logs" ADD CONSTRAINT "admin_audit_logs_actor_user_id_fkey" FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
