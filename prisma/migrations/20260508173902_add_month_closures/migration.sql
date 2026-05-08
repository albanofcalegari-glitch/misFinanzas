-- CreateTable
CREATE TABLE "month_closures" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "period_start" DATE NOT NULL,
    "period_end" DATE NOT NULL,
    "closed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "summary" JSONB NOT NULL,

    CONSTRAINT "month_closures_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "month_closures_user_id_idx" ON "month_closures"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "month_closures_user_id_period_start_key" ON "month_closures"("user_id", "period_start");

-- AddForeignKey
ALTER TABLE "month_closures" ADD CONSTRAINT "month_closures_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
