/* Genera scripts/qa_sql/crear_tablas_ppd_enap.js (se ejecuta en el servidor QA con qa_db_run.cjs).
   Solo esquema sch_leansurvey_qa. Una sola transacción: todo o nada. */
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../ENAP/gestion/diseno/PPD_Diseno_Propuesta_v4.html'), 'utf8');
const m = html.match(/const MASTER=(\[[\s\S]*?\]);\s*\n/);
if (!m) throw new Error('No se encontró MASTER en la maqueta');
const MASTER = JSON.parse(m[1]);
if (MASTER.length !== 74) throw new Error('Se esperaban 74 códigos, hay ' + MASTER.length);

const server = `
const pool = require('./src/config/dbConfig');
const MASTER = ${JSON.stringify(MASTER)};
(async () => {
  const c = pool; const S = 'sch_leansurvey_qa'; const out = {};
  try {
    await c.query('BEGIN');
    // ENAP no existe en tpar_empresas y exige RUT real: el proyecto se crea sin cliente (queda pendiente vincularlo)
    const ter = (await c.query('select id_empresa, name_empresa from ' + S + '.tpar_empresas where id_empresa = 2')).rows[0];
    if (!ter || !/terracon/i.test(ter.name_empresa)) throw new Error('La empresa 2 no es Terracon; se aborta sin cambios');
    out.id_terracon = ter.id_empresa; out.id_cliente = null;

    const T = n => S + '.tppd_enap_' + n;
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('maestro_actividad')} (
      codigo varchar(12) PRIMARY KEY, proceso varchar(120) NOT NULL, actividad varchar(200) NOT NULL,
      contempla jsonb NOT NULL DEFAULT '[]'::jsonb, activo boolean NOT NULL DEFAULT true, orden int NOT NULL DEFAULT 0,
      created_at timestamp NOT NULL DEFAULT now())\`);
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('persona')} (
      id_persona serial PRIMARY KEY, id_proyecto int NOT NULL REFERENCES \${S}.tpry_proyecto(id_proyecto),
      nombre varchar(150) NOT NULL, cargo varchar(80), rut varchar(15), activo boolean NOT NULL DEFAULT true,
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now())\`);
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('parte')} (
      id_parte serial PRIMARY KEY, id_proyecto int NOT NULL REFERENCES \${S}.tpry_proyecto(id_proyecto), id_empresa_cliente int,
      fecha date NOT NULL, folio varchar(40) UNIQUE,
      estado varchar(20) NOT NULL DEFAULT 'BORRADOR' CHECK (estado IN ('BORRADOR','FIRMADO')),
      id_user_supervisor int, hora_inicio time, hora_termino time, jornada_hh numeric(4,1) NOT NULL DEFAULT 8,
      lat_ref numeric(10,6), lon_ref numeric(10,6), observaciones text,
      total_hh numeric(8,1) NOT NULL DEFAULT 0, total_actividades int NOT NULL DEFAULT 0, total_fotos int NOT NULL DEFAULT 0,
      id_flow int, id_archivo_pdf varchar(100), url_pdf text, hash_sha256 varchar(64),
      approval_exec jsonb NOT NULL DEFAULT '[]'::jsonb, fecha_cierre timestamp, id_user_cierre int,
      uuid_cliente uuid UNIQUE, created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now(),
      UNIQUE (id_proyecto, fecha))\`);
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('parte_persona')} (
      id_parte int NOT NULL REFERENCES \${T('parte')}(id_parte) ON DELETE CASCADE,
      id_persona int NOT NULL REFERENCES \${T('persona')}(id_persona),
      presente boolean NOT NULL DEFAULT true, PRIMARY KEY (id_parte, id_persona))\`);
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('actividad')} (
      id_actividad serial PRIMARY KEY, id_parte int NOT NULL REFERENCES \${T('parte')}(id_parte) ON DELETE CASCADE,
      orden smallint NOT NULL CHECK (orden BETWEEN 1 AND 11), codigo varchar(12) NOT NULL REFERENCES \${T('maestro_actividad')}(codigo),
      avance_dia numeric(12,2), unidad_avance varchar(20), observacion text, UNIQUE (id_parte, orden))\`);
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('hh')} (
      id_actividad int NOT NULL REFERENCES \${T('actividad')}(id_actividad) ON DELETE CASCADE,
      id_persona int NOT NULL REFERENCES \${T('persona')}(id_persona),
      horas numeric(4,1) NOT NULL CHECK (horas >= 0), PRIMARY KEY (id_actividad, id_persona))\`);
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('recurso')} (
      id_recurso serial PRIMARY KEY, id_parte int NOT NULL REFERENCES \${T('parte')}(id_parte) ON DELETE CASCADE,
      tipo varchar(10) NOT NULL CHECK (tipo IN ('EQUIPO','MATERIAL')), nombre varchar(150) NOT NULL, unidad varchar(20),
      cantidad numeric(12,2) NOT NULL CHECK (cantidad > 0))\`);
    await c.query(\`CREATE TABLE IF NOT EXISTS \${T('foto')} (
      id_foto serial PRIMARY KEY, id_parte int NOT NULL REFERENCES \${T('parte')}(id_parte) ON DELETE CASCADE,
      id_actividad int REFERENCES \${T('actividad')}(id_actividad) ON DELETE SET NULL, id_archivo varchar(100),
      tomada_en timestamptz NOT NULL, latitud numeric(10,6), longitud numeric(10,6), precision_m numeric(7,1),
      comentario text NOT NULL CHECK (length(btrim(comentario)) > 0), uuid_cliente uuid UNIQUE,
      created_at timestamp NOT NULL DEFAULT now())\`);
    for (const [t, col] of [['persona','id_proyecto'],['parte_persona','id_persona'],['actividad','id_parte'],['actividad','codigo'],['hh','id_persona'],['recurso','id_parte'],['foto','id_parte'],['foto','id_actividad']])
      await c.query('CREATE INDEX IF NOT EXISTS ix_tppd_enap_' + t + '_' + col + ' ON ' + T(t) + '(' + col + ')');

    // Maestro de 74 actividades (Excel TPI-OTC-PRT-ENA02-18, hoja Actvidades de proceso)
    let n = 0;
    for (let i = 0; i < MASTER.length; i++) {
      const a = MASTER[i];
      const r = await c.query('INSERT INTO ' + T('maestro_actividad') + ' (codigo, proceso, actividad, contempla, orden) VALUES ($1,$2,$3,$4::jsonb,$5) ON CONFLICT (codigo) DO NOTHING', [a.c, a.p, a.a, JSON.stringify(a.k || []), i + 1]);
      n += r.rowCount;
    }
    out.maestro_insertados = n;

    // Proyecto ENAP Hualpen - San Fernando (solo si no existe)
    const cod = 'ENAP-HSF-2026';
    const ex = await c.query('select id_proyecto from ' + S + '.tpry_proyecto where codi_proyecto = $1', [cod]);
    if (ex.rows.length) { out.id_proyecto = ex.rows[0].id_proyecto; out.proyecto = 'ya existía'; }
    else {
      const ins = await c.query(\`INSERT INTO \${S}.tpry_proyecto
        (nombre_proyecto, objetivo_proyecto, fecha_creacion, id_usuario_creacion, id_proyecto_tipo, id_proyecto_estado, id_empresa, id_empresa_cliente, centro_costo, codi_proyecto, avance_plan_proyecto)
        VALUES ($1,$2,CURRENT_DATE,327,1,2,$3,$4,$5,$6,0) RETURNING id_proyecto\`,
        ['Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando',
         'Servicio de Mantenimiento Mayor del Oleoducto Hualpén - San Fernando de la Dirección de Almacenamiento y Oleoductos de ENAP Refinerías S.A. DA Mandante 31090486. Faena inicial: Santa Margarita (C-215G y C-215H).',
         out.id_terracon || 2, out.id_cliente, 'ENAP HUALPEN - SAN FERNANDO', cod]);
      out.id_proyecto = ins.rows[0].id_proyecto; out.proyecto = 'creado';
    }
    await c.query('COMMIT');
    const v = await c.query("select table_name from information_schema.tables where table_schema=$1 and table_name like 'tppd_enap%' order by 1", [S]);
    out.tablas = v.rows.map(r => r.table_name);
    out.maestro_total = (await c.query('select count(*)::int n from ' + T('maestro_actividad'))).rows[0].n;
  } catch (e) { out.error = e.message; try { await c.query('ROLLBACK'); out.rollback = true; } catch (x) {} }
  finally { console.log(JSON.stringify(out, null, 1)); process.exit(0); }
})();
`;
fs.mkdirSync(path.join(__dirname, 'qa_sql'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'qa_sql/crear_tablas_ppd_enap.js'), server, 'utf8');
console.log('Script generado. Códigos del maestro:', MASTER.length);
