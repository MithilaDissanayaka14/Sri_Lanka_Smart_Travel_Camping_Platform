CREATE TYPE "PackingCategory" AS ENUM ('TENT_SHELTER', 'SLEEPING_GEAR', 'COOKING_FOOD', 'CLOTHING', 'SAFETY_FIRST_AID', 'PERSONAL_ITEMS', 'OTHER');

CREATE TABLE "packing_checklists" (
    "id" UUID NOT NULL,
    "owner_user_id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "packing_checklists_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "packing_checklist_items" (
    "id" UUID NOT NULL,
    "checklist_id" UUID NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "category" "PackingCategory" NOT NULL,
    "quantity" INTEGER,
    "notes" VARCHAR(500),
    "is_packed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,
    CONSTRAINT "packing_checklist_items_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "packing_checklist_items_quantity_check" CHECK ("quantity" BETWEEN 1 AND 999)
);

CREATE INDEX "packing_checklists_owner_user_id_updated_at_id_idx" ON "packing_checklists"("owner_user_id", "updated_at", "id");
CREATE INDEX "packing_checklist_items_checklist_id_created_at_id_idx" ON "packing_checklist_items"("checklist_id", "created_at", "id");
ALTER TABLE "packing_checklists" ADD CONSTRAINT "packing_checklists_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "packing_checklist_items" ADD CONSTRAINT "packing_checklist_items_checklist_id_fkey" FOREIGN KEY ("checklist_id") REFERENCES "packing_checklists"("id") ON DELETE CASCADE ON UPDATE CASCADE;
