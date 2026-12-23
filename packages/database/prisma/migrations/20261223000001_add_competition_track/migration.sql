CREATE TYPE "competition_track" AS ENUM ('sport', 'academic');

ALTER TABLE "sports"
ADD COLUMN "competition_track" "competition_track" NOT NULL DEFAULT 'sport';
