CREATE TABLE "WebsiteSetting" (
  "key" VARCHAR(60) NOT NULL,
  "value" VARCHAR(500) NOT NULL,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WebsiteSetting_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "Technology" (
  "id" VARCHAR(60) NOT NULL,
  "titleFr" VARCHAR(120) NOT NULL,
  "titleEn" VARCHAR(120) NOT NULL,
  "descriptionFr" VARCHAR(500) NOT NULL,
  "descriptionEn" VARCHAR(500) NOT NULL,
  "photo" VARCHAR(60) NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT true,
  "position" INTEGER NOT NULL,
  "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Technology_pkey" PRIMARY KEY ("id")
);

INSERT INTO "Technology" ("id", "titleFr", "titleEn", "descriptionFr", "descriptionEn", "photo", "position") VALUES
  ('accufab-d1s', 'SHINING 3D AccuFab-D1s', 'SHINING 3D AccuFab-D1s', 'Imprimante 3D dentaire DLP.', 'Dental DLP 3D printer.', 'accufab-d1s', 1),
  ('aidite-amd-500e', 'Aidite AMD-500E', 'Aidite AMD-500E', 'Fraiseuse dentaire cinq axes pour la fabrication assistée par ordinateur.', 'Five-axis dental CAD/CAM milling machine.', 'aidite-amd-500e', 2),
  ('deprag-pl7-pro', 'DEPRAG PL7 Pro', 'DEPRAG PL7 Pro', 'Imprimante 3D dentaire LCD 8K.', 'Professional 8K LCD dental 3D printer.', 'deprag-pl7-pro', 3),
  ('creality-washing-station', 'Station de lavage Creality', 'Creality washing station', 'Station de post-traitement pour résine. Modèle exact à confirmer.', 'Resin post-processing station. Exact model pending confirmation.', 'creality-washing-station', 4);
