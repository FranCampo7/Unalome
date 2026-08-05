-- ============================================================
-- Migración: add_subject
-- Fase 2 — Nivel intermedio Subject entre Program y Module
--
-- Es aditiva: no modifica datos existentes.
-- Los módulos anteriores quedan con subjectId = NULL
-- y siguen funcionando igual que antes.
-- ============================================================

-- 1. Crear tabla subjects
CREATE TABLE "Subject" (
    "id"          SERIAL PRIMARY KEY,
    "nombre"      TEXT NOT NULL,
    "descripcion" TEXT,
    "orden"       INTEGER NOT NULL DEFAULT 0,
    "programId"   INTEGER NOT NULL,
    "activo"      BOOLEAN NOT NULL DEFAULT true,
    "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Subject_programId_fkey"
        FOREIGN KEY ("programId") REFERENCES "Program"("id")
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- 2. Índice para acelerar consultas por programa
CREATE INDEX "Subject_programId_idx" ON "Subject"("programId");

-- 3. Agregar columna subjectId a Module (nullable — compatibilidad con datos existentes)
ALTER TABLE "Module"
    ADD COLUMN "subjectId" INTEGER;

ALTER TABLE "Module"
    ADD CONSTRAINT "Module_subjectId_fkey"
        FOREIGN KEY ("subjectId") REFERENCES "Subject"("id")
        ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Module_subjectId_idx" ON "Module"("subjectId");
