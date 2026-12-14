-- What each supplier supplies, as our own categories.
CREATE TABLE "supplier_categories" (
    "supplierId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    CONSTRAINT "supplier_categories_pkey" PRIMARY KEY ("supplierId","categoryId")
);
CREATE INDEX "supplier_categories_categoryId_idx" ON "supplier_categories"("categoryId");
ALTER TABLE "supplier_categories" ADD CONSTRAINT "supplier_categories_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "supplier_categories" ADD CONSTRAINT "supplier_categories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Current suppliers: the categories of the products they already make.
INSERT INTO "supplier_categories" ("supplierId", "categoryId")
SELECT DISTINCT sp."supplierId", p."categoryId"
FROM "supplier_products" sp JOIN "products" p ON p."id" = sp."productId";

-- Catalogs, kept as a path on our own computer.
CREATE TABLE "supplier_catalogs" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "supplier_catalogs_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "supplier_catalogs_supplierId_idx" ON "supplier_catalogs"("supplierId");
ALTER TABLE "supplier_catalogs" ADD CONSTRAINT "supplier_catalogs_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Contacts: the name may be unknown; what we saved them as in WeChat.
ALTER TABLE "supplier_contacts" ALTER COLUMN "name" DROP NOT NULL;
ALTER TABLE "supplier_contacts" ADD COLUMN "wechatName" TEXT;
