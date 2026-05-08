-- AlterTable
ALTER TABLE "categories" ADD COLUMN "user_id" TEXT;

-- CreateIndex
CREATE INDEX "categories_user_id_idx" ON "categories"("user_id");

-- DropIndex (old unique without userId)
DROP INDEX "categories_name_type_key";

-- CreateIndex (new unique with userId)
CREATE UNIQUE INDEX "categories_name_type_user_id_key" ON "categories"("name", "type", "user_id");

-- AddForeignKey
ALTER TABLE "categories" ADD CONSTRAINT "categories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
