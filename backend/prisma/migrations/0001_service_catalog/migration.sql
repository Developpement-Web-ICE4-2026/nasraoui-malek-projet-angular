CREATE TABLE "Service" (
    "slug" TEXT PRIMARY KEY,
    "titleFr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT TRUE
);
