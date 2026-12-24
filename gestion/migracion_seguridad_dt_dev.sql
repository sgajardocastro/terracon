-- Migración Seguridad DT en Ambiente DEV (sch_leansurvey_dev)
-- Sub-bloque 4.1: Flujo Colectivo Dinámico DT (Templates 82, 89, 94, 146..150, 194, 195)
-- Sub-bloque 4.2: Protocolo IRL DS 44 Doble Firma vía Magic Link (tirl_tokens + Flujo 21 + Templates 109, 126..140)

BEGIN;

-- 1. Asegurar flag_flow_fin = true en el paso 3 (cierre) del Flujo 2 (FES Colectiva)
UPDATE sch_leansurvey_dev.tflw_template_steps
SET flag_flow_fin = true
WHERE id_flow_tmpl = 2 AND flow_tmpl_step_orden = 3;

-- 2. Vincular templates operacionalmente colectivos al Flujo 2 en DEV
UPDATE sch_leansurvey_dev.tsrv_templates
SET id_flow_tmpl = 2
WHERE id_template IN (82, 89, 94, 146, 147, 148, 149, 150, 194, 195);

-- 3. Crear tabla tirl_tokens para Doble Firma FES vía Magic Link (DS 44)
CREATE TABLE IF NOT EXISTS sch_leansurvey_dev.tirl_tokens (
    id_token        SERIAL PRIMARY KEY,
    token           UUID NOT NULL DEFAULT gen_random_uuid(),
    id_user         INTEGER NOT NULL REFERENCES sch_leansurvey_dev.tsec_users(id_user),
    id_template     INTEGER NOT NULL REFERENCES sch_leansurvey_dev.tsrv_templates(id_template),
    id_user_prev    INTEGER NOT NULL REFERENCES sch_leansurvey_dev.tsec_users(id_user),
    id_proyecto     INTEGER REFERENCES sch_leansurvey_dev.tpry_proyecto(id_proyecto),
    id_survey       INTEGER REFERENCES sch_leansurvey_dev.tsrv_survey(id_survey) ON DELETE CASCADE,
    id_flow         INTEGER REFERENCES sch_leansurvey_dev.tflw_flows(id_flow) ON DELETE SET NULL,
    tipo            VARCHAR(20) NOT NULL DEFAULT 'EMPLEADO',
    used            BOOLEAN NOT NULL DEFAULT false,
    used_at         TIMESTAMPTZ,
    ip_firma        VARCHAR(45),
    user_agent      TEXT,
    expires_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '72 hours'),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_tirl_tokens_token ON sch_leansurvey_dev.tirl_tokens(token);
CREATE INDEX IF NOT EXISTS idx_tirl_tokens_survey ON sch_leansurvey_dev.tirl_tokens(id_survey);

-- 4. Crear Plantilla de Flujo 21: FES IRL DS 44 - Doble Firma (Trabajador + Prevencionista)
INSERT INTO sch_leansurvey_dev.tflw_templates (
    id_flow_tmpl, flow_tmpl_name, id_empresa, flow_tmpl_desc, flow_tmpl_estado, flag_cargo
) VALUES (
    21, 'FES IRL DS 44 - Doble Firma', 2, 'Doble Firma Legal DS 44: Paso 1 Trabajador Acusa Recibo, Paso 2 Prevencionista Certifica', 'A', false
) ON CONFLICT (id_flow_tmpl) DO UPDATE SET
    flow_tmpl_name = EXCLUDED.flow_tmpl_name,
    flow_tmpl_desc = EXCLUDED.flow_tmpl_desc,
    flow_tmpl_estado = 'A';

SELECT setval('sch_leansurvey_dev.tflw_templates_id_flow_tmpl_seq', GREATEST((SELECT MAX(id_flow_tmpl) FROM sch_leansurvey_dev.tflw_templates), 21));

DELETE FROM sch_leansurvey_dev.tflw_template_steps WHERE id_flow_tmpl = 21;

INSERT INTO sch_leansurvey_dev.tflw_template_steps (
    id_flow_tmpl, flow_tmpl_step_orden, flow_tmpl_step_fase, flow_tmpl_step_name, obligatorio, id_rol, flag_flow_fin, flag_equipo, cargo
) VALUES
    (21, 1, 'PENDIENTE', 'Acuse de Recibo Trabajador (IRL DS 44)', true, -1, false, false, NULL),
    (21, 2, 'EN ESPERA', 'Certificación Prevencionista (IRL DS 44)', true, 6, true, false, 'Prevencionista');

-- 5. Asignar id_flow_tmpl = 21 a los 13 Templates IRL por Cargo y Entrega EPP (109)
UPDATE sch_leansurvey_dev.tsrv_templates
SET id_flow_tmpl = 21
WHERE id_template IN (109, 126, 127, 128, 129, 131, 132, 133, 135, 136, 137, 138, 139, 140);

-- Permisos a usr_dev
GRANT ALL PRIVILEGES ON TABLE sch_leansurvey_dev.tirl_tokens TO usr_dev;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA sch_leansurvey_dev TO usr_dev;

COMMIT;
