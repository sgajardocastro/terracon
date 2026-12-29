const pool = require("../config/postgresPool");
const DB_SCHEMA = process.env.DB_SCHEMA || 'sch_leansurvey_dev';
const { generarPDFDesdeHtml } = require("../services/exportService");
const archivoController = require("./archivoController");
const path = require("path");

const getOrCreateInforme = async (req, res) => {
    const { id_empresa, id_proyecto, id_periodo, tipo = 'SST' } = req.body || {};
    if (!id_proyecto || !id_periodo) {
        return res.status(400).json({ error: "id_proyecto e id_periodo son obligatorios." });
    }
    console.log("getOrCreateInforme recibido:", { id_empresa, id_proyecto, id_periodo, tipo });

    try {
        const querySelect = `
            SELECT * FROM ${DB_SCHEMA}.tsst_informes 
            WHERE id_proyecto = $1 AND id_periodo = $2::varchar AND tipo_informe = $3
        `;
        const result = await pool.query(querySelect, [id_proyecto, id_periodo, tipo]);

        if (result.rows.length > 0) {
            return res.status(200).json(result.rows[0]);
        }

        const queryInsert = `
            INSERT INTO ${DB_SCHEMA}.tsst_informes (
                id_empresa, id_proyecto, id_periodo, tipo_informe, estado, data_json
            ) VALUES ($1, $2, $3, $4, 'borrador', $5)
            RETURNING *
        `;

        const defaultData = {
            protocolos_minsal: [],
            metas_mandante: [],
            observaciones: ""
        };

        const newInforme = await pool.query(queryInsert, [
            id_empresa,
            id_proyecto,
            id_periodo,
            tipo,
            JSON.stringify(defaultData)
        ]);

        res.status(201).json(newInforme.rows[0]);
    } catch (error) {
        console.error("Error en getOrCreateInforme:", error.message);
        res.status(500).json({ error: "No se pudo obtener o crear el informe." });
    }
};

const getAccidentabilidad = async (req, res) => {
    const { id_informe } = req.params;
    try {
        const result = await pool.query(`SELECT * FROM ${DB_SCHEMA}.tsst_accidentabilidad WHERE id_informe = $1 ORDER BY fecha_suceso DESC`, [id_informe]);
        res.json(result.rows);
    } catch (error) {
        console.error("Error en getAccidentabilidad QA:", error.message);
        res.status(500).json({ error: "Error al obtener registros." });
    }
};

const saveAccidentabilidad = async (req, res) => {
    const { id_accidentabilidad, id_informe, ...data } = req.body || {};
    if (!id_accidentabilidad && !id_informe) {
        return res.status(400).json({ error: "id_informe es obligatorio para crear un registro de accidentabilidad." });
    }
    try {
        if (id_accidentabilidad) {
            const fields = Object.keys(data).map((key, i) => `${key} = $${i + 1}`).join(", ");
            const values = Object.values(data);
            const query = `UPDATE ${DB_SCHEMA}.tsst_accidentabilidad SET ${fields} WHERE id_accidentabilidad = $${values.length + 1} RETURNING *`;
            const result = await pool.query(query, [...values, id_accidentabilidad]);
            res.json(result.rows[0]);
        } else {
            const keys = Object.keys(data);
            const values = Object.values(data);
            const placeholders = keys.map((_, i) => `$${i + 2}`).join(", ");
            const query = `INSERT INTO ${DB_SCHEMA}.tsst_accidentabilidad (id_informe, ${keys.join(", ")}) VALUES ($1, ${placeholders}) RETURNING *`;
            const result = await pool.query(query, [id_informe, ...values]);
            res.status(201).json(result.rows[0]);
        }
    } catch (error) {
        console.error("Error en saveAccidentabilidad QA:", error.message);
        res.status(500).json({ error: "Error al guardar accidentabilidad." });
    }
};

const deleteAccidentabilidad = async (req, res) => {
    const { id_accidentabilidad } = req.params;
    try {
        await pool.query(`DELETE FROM ${DB_SCHEMA}.tsst_accidentabilidad WHERE id_accidentabilidad = $1`, [id_accidentabilidad]);
        res.json({ message: "Registro eliminado." });
    } catch (error) {
        console.error("Error en deleteAccidentabilidad QA:", error.message);
        res.status(500).json({ error: "Error al eliminar." });
    }
};

const updateInforme = async (req, res) => {
    const { id_informe } = req.params;
    const data = req.body;
    try {
        const fields = Object.keys(data).map((key, i) => `${key} = $${i + 1}`).join(", ");
        const values = Object.values(data);
        const query = `UPDATE ${DB_SCHEMA}.tsst_informes SET ${fields} WHERE id_informe = $${values.length + 1} RETURNING *`;
        const result = await pool.query(query, [...values, id_informe]);
        res.json(result.rows[0]);
    } catch (error) {
        console.error("Error en updateInforme QA:", error.message);
        res.status(500).json({ error: "Error al actualizar." });
    }
};

const getIncidentes = async (req, res) => {
    const { id_informe } = req.params;
    try {
        const result = await pool.query(`SELECT * FROM ${DB_SCHEMA}.tsst_incidentes WHERE id_informe = $1 ORDER BY fecha_incidente DESC`, [id_informe]);
        res.json(result.rows);
    } catch (error) {
        console.error("Error en getIncidentes QA:", error.message);
        res.status(500).json({ error: "Error al obtener incidentes." });
    }
};

const saveIncidente = async (req, res) => {
    const data = req.body || {};
    const { id_incidente } = data;
    if (!id_incidente && !data.id_informe) {
        return res.status(400).json({ error: "id_informe es obligatorio para crear un incidente." });
    }
    try {
        if (id_incidente) {
            const fields = Object.keys(data).filter(k => k !== 'id_incidente').map((key, i) => `${key} = $${i + 1}`).join(", ");
            const values = Object.keys(data).filter(k => k !== 'id_incidente').map(k => data[k]);
            const query = `UPDATE ${DB_SCHEMA}.tsst_incidentes SET ${fields} WHERE id_incidente = $${values.length + 1} RETURNING *`;
            const result = await pool.query(query, [...values, id_incidente]);
            res.json(result.rows[0]);
        } else {
            const filteredData = { ...data };
            if (!filteredData.id_incidente) delete filteredData.id_incidente;
            const fields = Object.keys(filteredData).join(", ");
            const placeholders = Object.keys(filteredData).map((_, i) => `$${i + 1}`).join(", ");
            const values = Object.values(filteredData);
            const query = `INSERT INTO ${DB_SCHEMA}.tsst_incidentes (${fields}) VALUES (${placeholders}) RETURNING *`;
            const result = await pool.query(query, values);
            res.json(result.rows[0]);
        }
    } catch (error) {
        console.error("Error en saveIncidente QA:", error.message);
        res.status(500).json({ error: "Error al guardar incidente." });
    }
};

const deleteIncidente = async (req, res) => {
    const { id_incidente } = req.params;
    try {
        await pool.query(`DELETE FROM ${DB_SCHEMA}.tsst_incidentes WHERE id_incidente = $1`, [id_incidente]);
        res.json({ message: "Eliminado." });
    } catch (error) {
        res.status(500).json({ error: "Error." });
    }
};

const savePDFFromHtml = async (req, res) => {
    const { id_informe } = req.params;
    const { htmlContent } = req.body;

    try {
        const query = `SELECT * FROM ${DB_SCHEMA}.tsst_informes WHERE id_informe = $1`;
        const informeRes = await pool.query(query, [id_informe]);

        if (informeRes.rows.length === 0) return res.status(404).json({ error: "Informe no encontrado." });
        const informe = informeRes.rows[0];

        const folderName = informe.tipo_informe === "AUDITORIA" ? "auditoria" : "sst_informes";
        const path_base = `/u05/LeanDocs/${folderName}/`;
        const fileName = `${informe.tipo_informe}_${id_informe.substring(0, 8)}_${Date.now()}.pdf`;

        const tempPath = await generarPDFDesdeHtml(htmlContent, fileName);

        const archivoId = await archivoController.guardarArchivoDesdeRuta({
            filePath: tempPath,
            tipo_doc: informe.tipo_informe === "AUDITORIA" ? "INFORME_AUDITORIA" : "INFORME_SST",
            mimetype: "application/pdf",
            path_doc: path_base,
            id_user: 1, 
            estado: "ACTIVO"
        });

        const url_pdf = `/archivo/${folderName}/${archivoId.name_doc_interno}`;
        await pool.query(`UPDATE ${DB_SCHEMA}.tsst_informes SET url_pdf = $1 WHERE id_informe = $2`, [url_pdf, id_informe]);

        res.json({ url_pdf });
    } catch (error) {
        console.error("Error en savePDFFromHtml QA:", error.message);
        res.status(500).json({ error: error.message });
    }
};

const getDashboardKpis = async (req, res) => {
    try {
        const id_empresa = req.query.id_empresa || req.query.empresa_id;
        const id_proyecto = req.query.id_proyecto || req.query.proyecto_id;
        const filters = [];
        const params = [];

        if (id_empresa && !isNaN(Number(id_empresa))) {
            params.push(Number(id_empresa));
            filters.push(`i.id_empresa = $${params.length}`);
        }
        if (id_proyecto && !isNaN(Number(id_proyecto))) {
            params.push(Number(id_proyecto));
            filters.push(`i.id_proyecto = $${params.length}`);
        }
        const whereSql = filters.length ? `AND ${filters.join(" AND ")}` : "";

        // 1. Informes SST
        const sstRes = await pool.query(
            `SELECT i.id_informe, i.id_periodo, i.estado,
                    COALESCE(i.promedio_trabajadores_dia, 0) AS prom_trab,
                    COALESCE(i.horas_hombre_periodo, 0) AS hh_periodo,
                    i.data_json
             FROM ${DB_SCHEMA}.tsst_informes i
             WHERE i.tipo_informe = 'SST' ${whereSql}
             ORDER BY i.fecha_creacion ASC`,
            params
        );

        const accRes = await pool.query(
            `SELECT COUNT(*)::int AS total_acc,
                    COUNT(*) FILTER (WHERE UPPER(COALESCE(a.stp_ctp, '')) LIKE '%CTP%' OR UPPER(COALESCE(a.stp_ctp, '')) LIKE '%CON TIEMPO%' OR COALESCE(a.dias_perdidos, 0) > 0)::int AS total_ctp,
                    COALESCE(SUM(a.dias_perdidos), 0)::int AS total_dias_perdidos
             FROM ${DB_SCHEMA}.tsst_accidentabilidad a
             INNER JOIN ${DB_SCHEMA}.tsst_informes i ON a.id_informe = i.id_informe
             WHERE i.tipo_informe = 'SST' ${whereSql}`,
            params
        );

        const incRes = await pool.query(
            `SELECT COUNT(*)::int AS total_inc
             FROM ${DB_SCHEMA}.tsst_incidentes inc
             INNER JOIN ${DB_SCHEMA}.tsst_informes i ON inc.id_informe = i.id_informe
             WHERE i.tipo_informe = 'SST' ${whereSql}`,
            params
        );

        let totalHH = 0;
        let sumPromTrab = 0;
        let countPromTrab = 0;
        let totalCampanas = 0;
        let sumAvanceMinsal = 0;
        let countMinsal = 0;
        const capacitacionesMensuales = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        const seriesAcc = [];
        const seriesDias = [];
        const seriesTrab = [];
        const seriesIA = [];
        const seriesIF = [];
        const seriesIG = [];

        const monthNamesMap = {
            enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
            julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11
        };

        const parseMonthIdx = (periodo) => {
            const s = String(periodo || "").trim().toLowerCase();
            if (/^\d{6}$/.test(s)) return Math.max(0, Math.min(11, parseInt(s.substring(4, 6), 10) - 1));
            for (const [name, idx] of Object.entries(monthNamesMap)) {
                if (s.includes(name)) return idx;
            }
            return -1;
        };

        for (const row of sstRes.rows) {
            const d = typeof row.data_json === "string" ? (() => { try { return JSON.parse(row.data_json); } catch (_) { return {}; } })() : (row.data_json || {});
            const m = d.metricas_calculadas || {};
            const hh = Number(row.hh_periodo) || Number(m.horas_hombre) || 0;
            const trab = Number(row.prom_trab) || Number(m.promedio_trabajadores) || 0;
            totalHH += hh;
            if (trab > 0) { sumPromTrab += trab; countPromTrab++; }

            const caps = Array.isArray(d.capacitaciones) ? d.capacitaciones.filter(c => c && String(c.nombre || "").trim() !== "") : [];
            const mIdx = parseMonthIdx(row.id_periodo);
            if (mIdx >= 0) capacitacionesMensuales[mIdx] += caps.length;

            const camps = Array.isArray(d.campanasSST) ? d.campanasSST.filter(c => c && String(c.nombre || "").trim() !== "") : [];
            totalCampanas += camps.length;

            const prots = Array.isArray(d.protocolosMinsal) ? d.protocolosMinsal.filter(p => p && Number(p.programado) > 0) : [];
            if (prots.length) {
                const avg = prots.reduce((acc, p) => acc + Math.round(((Number(p.real) || 0) / Number(p.programado)) * 100), 0) / prots.length;
                sumAvanceMinsal += avg;
                countMinsal++;
            }

            seriesAcc.push(Number(m.total_accidentes || 0));
            seriesDias.push(Number(m.total_dias_perdidos || 0));
            seriesTrab.push(trab);
            seriesIA.push(Number(m.indice_accidentabilidad || 0));
            seriesIF.push(Number(m.indice_frecuencia || 0));
            seriesIG.push(Number(m.indice_gravedad || 0));
        }

        // Sumar también surveys de Capacitaciones (familia 25) y Charla Diaria (familia 32)
        const capSrvFilters = ["ts.id_template IN (82, 94, 194, 195)"];
        const capSrvParams = [];
        if (id_proyecto && !isNaN(Number(id_proyecto))) {
            capSrvParams.push(Number(id_proyecto));
            capSrvFilters.push(`ts.id_proyecto = $${capSrvParams.length}`);
        }
        const capSrvRes = await pool.query(
            `SELECT EXTRACT(MONTH FROM COALESCE(ts.fecha_real_ini, ts.created))::int AS mes, COUNT(*)::int AS cnt
             FROM ${DB_SCHEMA}.tsrv_survey ts
             WHERE ${capSrvFilters.join(" AND ")}
             GROUP BY 1`,
            capSrvParams
        );
        for (const r of capSrvRes.rows) {
            if (r.mes >= 1 && r.mes <= 12) capacitacionesMensuales[r.mes - 1] += r.cnt;
        }

        // 2. Auditoría Legal (última y total)
        const audRes = await pool.query(
            `SELECT i.id_informe, i.id_periodo, i.estado, i.url_pdf, i.data_json
             FROM ${DB_SCHEMA}.tsst_informes i
             WHERE i.tipo_informe = 'AUDITORIA' ${whereSql}
             ORDER BY i.fecha_creacion DESC`,
            params
        );
        let ultimaAuditoria = null;
        if (audRes.rows.length > 0) {
            const parsedAuds = audRes.rows.map(row => {
                const d = typeof row.data_json === "string" ? (() => { try { return JSON.parse(row.data_json); } catch (_) { return {}; } })() : (row.data_json || {});
                let cumple = 0, noCumple = 0, noAplica = 0, sancionUtm = 0;
                if (d.metricas_auditoria) {
                    cumple = Number(d.metricas_auditoria.cumple || 0);
                    noCumple = Number(d.metricas_auditoria.no_cumple || 0);
                    noAplica = Number(d.metricas_auditoria.no_aplica || 0);
                    sancionUtm = Number(d.metricas_auditoria.sancion_utm || 0);
                } else if (Array.isArray(d.auditGroups)) {
                    const cat = String(d.dotacion_categoria || d.dotacionCategoria || "SEGUNDA").toUpperCase();
                    const scale = cat === "PRIMERA"
                        ? { LEVE: 10, GRAVE: 20, GRAVISIMA: 40 }
                        : (cat === "TERCERA" ? { LEVE: 30, GRAVE: 40, GRAVISIMA: 60 } : { LEVE: 20, GRAVE: 40, GRAVISIMA: 60 });
                    d.auditGroups.forEach(g => (g.items || []).forEach(it => {
                        if (it.status === "CUMPLE") cumple++;
                        else if (it.status === "NO CUMPLE") {
                            noCumple++;
                            const explicitUtm = Number(it.final_utm || 0);
                            if (explicitUtm > 0) {
                                sancionUtm += explicitUtm;
                            } else {
                                const grav = String(it.gravedad || it.severity || "").toUpperCase().replace("Í", "I");
                                sancionUtm += grav.includes("GRAVISIMA") ? scale.GRAVISIMA : (grav.includes("GRAVE") ? scale.GRAVE : scale.LEVE);
                            }
                        } else if (it.status === "NO APLICA") noAplica++;
                    }));
                }
                const evaluados = cumple + noCumple;
                return {
                    id_informe: row.id_informe,
                    id_periodo: row.id_periodo,
                    estado: row.estado,
                    url_pdf: row.url_pdf,
                    cumple,
                    no_cumple: noCumple,
                    no_aplica: noAplica,
                    evaluados,
                    cumplimiento_pct: evaluados > 0 ? Math.round((cumple / evaluados) * 100) : 0,
                    sancion_utm: sancionUtm
                };
            });

            const evaluadas = parsedAuds.filter(a => a.evaluados > 0);
            if (evaluadas.length > 0) {
                const chosen = id_proyecto
                    ? evaluadas[0]
                    : [...evaluadas].sort((a, b) => {
                        const aTerm = String(a.estado || "").toUpperCase() === "TERMINADO" ? 1 : 0;
                        const bTerm = String(b.estado || "").toUpperCase() === "TERMINADO" ? 1 : 0;
                        if (aTerm !== bTerm) return bTerm - aTerm;
                        return b.evaluados - a.evaluados;
                    })[0];
                ultimaAuditoria = {
                    ...chosen,
                    total_auditorias: evaluadas.length
                };
            }
        }

        // 3. Brechas de Control (id_template = 143)
        const brFilters = ["s.id_template = 143"];
        const brParams = [];
        if (id_proyecto && !isNaN(Number(id_proyecto))) {
            brParams.push(Number(id_proyecto));
            brFilters.push(`s.id_proyecto = $${brParams.length}`);
        }
        const brRes = await pool.query(
            `SELECT COUNT(*)::int AS total,
                    COUNT(*) FILTER (WHERE UPPER(COALESCE(s.estado_srv, '')) = 'APROBADO')::int AS cerradas
             FROM ${DB_SCHEMA}.tsrv_survey s
             WHERE ${brFilters.join(" AND ")}`,
            brParams
        );

        const totalAcc = Number(accRes.rows[0]?.total_acc || 0);
        const totalCtp = Number(accRes.rows[0]?.total_ctp || 0);
        const totalDiasPerdidos = Number(accRes.rows[0]?.total_dias_perdidos || 0);
        const totalInc = Number(incRes.rows[0]?.total_inc || 0);
        const promTrabGlobal = countPromTrab > 0 ? Number((sumPromTrab / countPromTrab).toFixed(1)) : 0;
        const idxAcc = promTrabGlobal > 0 ? Number(((totalCtp / promTrabGlobal) * 100).toFixed(2)) : 0;
        const idxFrec = totalHH > 0 ? Number(((totalCtp * 1000000) / totalHH).toFixed(2)) : 0;
        const idxGrav = totalHH > 0 ? Number(((totalDiasPerdidos * 1000000) / totalHH).toFixed(2)) : 0;

        res.json({
            ok: true,
            sst: {
                total_informes: sstRes.rows.length,
                total_accidentes: totalAcc,
                total_accidentes_ctp: totalCtp,
                total_dias_perdidos: totalDiasPerdidos,
                total_incidentes: totalInc,
                promedio_trabajadores: promTrabGlobal,
                horas_hombre: totalHH,
                indice_accidentabilidad: idxAcc,
                indice_frecuencia: idxFrec,
                indice_gravedad: idxGrav,
                total_campanas: totalCampanas,
                avance_minsal_pct: countMinsal > 0 ? Math.round(sumAvanceMinsal / countMinsal) : 0,
                series: {
                    accidentes: seriesAcc.length ? seriesAcc : [0],
                    dias_perdidos: seriesDias.length ? seriesDias : [0],
                    trabajadores: seriesTrab.length ? seriesTrab : [0],
                    indice_accidentabilidad: seriesIA.length ? seriesIA : [0],
                    indice_frecuencia: seriesIF.length ? seriesIF : [0],
                    indice_gravedad: seriesIG.length ? seriesIG : [0]
                }
            },
            capacitaciones_mensuales: capacitacionesMensuales,
            auditoria_legal: ultimaAuditoria || {
                total_auditorias: 0,
                cumplimiento_pct: 0,
                cumple: 0,
                no_cumple: 0,
                sancion_utm: 0
            },
            brechas_control: {
                total: Number(brRes.rows[0]?.total || 0),
                cerradas: Number(brRes.rows[0]?.cerradas || 0),
                abiertas: Math.max(0, Number(brRes.rows[0]?.total || 0) - Number(brRes.rows[0]?.cerradas || 0))
            }
        });
    } catch (error) {
        console.error("Error en getDashboardKpis:", error.message);
        res.status(500).json({ ok: false, error: "Error al calcular KPIs del dashboard de seguridad." });
    }
};

const getInformesEstados = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id_informe, id_empresa, id_proyecto, id_periodo, tipo_informe, estado, url_pdf, fecha_creacion
             FROM ${DB_SCHEMA}.tsst_informes
             ORDER BY fecha_creacion DESC`
        );
        return res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error en getInformesEstados:", error.message);
        return res.status(500).json({ error: "Error al obtener estados de informes SST." });
    }
};

module.exports = {
    getOrCreateInforme,
    getAccidentabilidad,
    saveAccidentabilidad,
    deleteAccidentabilidad,
    getIncidentes,
    saveIncidente,
    deleteIncidente,
    updateInforme,
    savePDFFromHtml,
    getDashboardKpis,
    getInformesEstados
};
