module.exports = [
  {
    "uri": "/ejemplo",
    "tipo": "normal",
    "query": "SELECT 'Hola desde SQL' AS mensaje",
    "where": false
  },
  {
    "uri": "/ejemplo2",
    "tipo": "normal",
    "query": "SELECT * FROM tsec_users",
    "where": false
  },
  {
    "uri": "/prueba",
    "tipo": "normal",
    "query": "SELECT * FROM prueba WHERE id = 1"
  },
  {
    "nombre": "/leandglobal/prueba2",
    "uri": "/prueba2",
    "comentario": "Llenado de la vista/tabla de Stock",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": "select 1 valor",
    "datos": "select * from prueba where 1=1 AND fecha_desde >= TO_DATE('$fecha_desde', 'yyyy-mm-dd') AND fecha_hasta <= TO_DATE('$fecha_hasta', 'yyyy-mm-dd') $secatrib $teratrib $in"
  },
  {
    "uri": "/leanglobal/archivos",
    "tipo": "normal",
    "query": "SELECT * FROM sch_leansurvey.tfmg_file",
    "where": true
  },
  {
    "uri": "/leanglobal/procesosSurvey",
    "tipo": "normal",
    "query": "select ts.id_survey, ar.name_area, te.name_template_srv , te.codi_template_srv , te.desc_template_srv, py.nombre_proyecto, em.name_empresa name_empresa_cliente, to_char(ts.fecha_plan_ini, 'yyyy-mm-dd') fecha_plan_ini, ts.id_user, ts.estado_srv from tsrv_survey ts, tsrv_templates te, tsrv_tipo_template tt, tpar_area ar, tpar_empresas em, tpry_proyecto py where ts.id_template = te.id_template and ts.id_tipo_srv = tt.id_tipo_srv and tt.id_area = ar.id_area and ts.id_empresa_cliente = em.id_empresa and ts.id_proyecto = py.id_proyecto order by ts.id_survey",
    "where": true
  },
  {
    "uri": "/leanglobal/procesosSurveyDetail",
    "tipo": "normal",
    "query": "select te.id_template, ts.id_survey, ts.id_flow, ts.id_proyecto, ts.correlativo_contrato, ar.name_area, ts.fecha_ejec_fin, tt.name_tipo_srv, tt.codi_tipo_srv , te.name_template_srv , te.codi_template_srv , te.desc_template_srv, te.desc_template_srv, py.nombre_proyecto, em.name_empresa name_empresa_cliente, to_char(ts.fecha_plan_ini, 'yyyy-mm-dd') fecha_plan_ini, to_char(ts.fecha_plan_fin, 'yyyy-mm-dd') fecha_plan_fin, to_char(ts.fecha_real_ini, 'yyyy-mm-dd') fecha_real_ini, to_char(ts.fecha_real_fin, 'yyyy-mm-dd') fecha_real_fin, ts.id_user, ts.estado_srv, ts.latitud, ts.longitud, ts.header_exec, ts.body_exec, ts.approval_exec from tsrv_survey ts, tsrv_templates te, tsrv_tipo_template tt, tpar_area ar, tpar_empresas em, tpry_proyecto py where ts.id_template = te.id_template and ts.id_tipo_srv = tt.id_tipo_srv and tt.id_area = ar.id_area and ts.id_empresa_cliente = em.id_empresa and ts.id_proyecto = py.id_proyecto",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerAreas",
    "tipo": "normal",
    "query": "select id_area, name_area, id_empresa from tpar_area",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerTipoTemplate",
    "tipo": "normal",
    "query": "select * from tsrv_tipo_template",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerTemplates",
    "tipo": "normal",
    "query": "select * from tsrv_templates",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerEmpresas",
    "tipo": "normal",
    "query": "select * from tpar_empresas",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerProyectos",
    "tipo": "normal",
    "where": true,
    "query": "\n    select\n    vp.id_proyecto,\n    vp.id_proyecto_padre,\n    vp.nombre_proyecto,\n    vp.objetivo_proyecto,\n    vp.observacion_proyecto,\n    vp.fecha_plan_ini,\n    vp.fecha_plan_fin,\n    vp.fecha_real_ini,\n    vp.fecha_real_fin,\n    vp.fecha_creacion,\n    vp.fecha_modificacion,\n    vp.duracion_plan,\n    vp.duracion_real,\n    vp.id_usuario_jefe_proyecto,\n    vp.nombre_jefe_proyecto,\n    vp.id_usuario_creacion,\n    vp.id_usuario_modificacion,\n    vp.id_usuario_cliente,\n    vp.id_proyecto_tipo,\n    vp.id_proyecto_estado,\n    vp.id_empresa,\n    vp.id_empresa_cliente,\n    vp.name_empresa_cliente,\n    vp.centro_costo,\n    vp.codi_proyecto,\n    va.unidades_reales,\n    va.unidades_planificadas,\n    '% ' ||to_char(va.pct_desviacion, 'FM999,999,990.00') pct_desviacion,\n    vp.json_field\n    from vw_proyectos_full vp\n        left join vw_gantt_avance_proyecto va on va.id_proyecto = vp.id_proyecto\n    where vp.id_proyecto > -1\n  "
  },
  {
    "uri": "/leanglobal/obtenerAreasAutonomos",
    "tipo": "normal",
    "query": "\n      select\n        a.name_area,\n        a.id_area,\n        t1.id_tipo_srv,\n        t1.name_tipo_srv,\n        t2.id_template,\n        t2.name_template_srv\n      from tpar_area a,\n           tsrv_tipo_template t1,\n           tsrv_templates t2\n      where a.id_area = t1.id_area\n        and t1.id_tipo_srv = t2.id_tipo_srv\n        and t2.flag_autonomo\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerFamilias",
    "tipo": "normal",
    "query": "select t.id_tipo_srv, t.name_tipo_srv, t.id_area, a.name_area, t.id_empresa, t.flag_personalizado from tsrv_tipo_template t, tpar_area a where a.id_area  = t.id_area",
    "where": true
  },
  {
    "nombre": "/leandglobal/procesosSurveyV3",
    "uri": "/leanglobal/procesosSurveyV3",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "select 1 valor from vw_procesossurvey ts",
    "cumplimiento": "select 1 valor from vw_procesossurvey ts",
    "datos": "\n      SELECT *\n      FROM vw_procesossurvey ts\n      WHERE DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n      ORDER BY ts.id_survey\n    ",
    "where": true
  },
  {
    "nombre": "/leandglobal/procesosSurveyV4",
    "uri": "/leanglobal/procesosSurveyV4",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "in": "v.id_survey",
    "indicador": "\n      SELECT COUNT(*)::int AS valor\n      FROM vw_procesossurvey v\n      WHERE DATE(v.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(v.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n        $in\n    ",
    "datos": "\n      WITH base AS (\n        SELECT\n          v.*,\n          s.header_exec,\n          s.body_exec,\n          s.approval_exec,\n          COALESCE(\n            s.body_exec::jsonb->'asignaciones'->0->>'Contratista',\n            s.body_exec::jsonb->'asignaciones'->0->>'contratista',\n            s.body_exec::jsonb->'asignaciones'->0->>'id_user_contratista',\n            s.body_exec::jsonb->'asignaciones'->0->>'id_user_contratista_asignado',\n            ''\n          ) AS id_user_contratista_txt,\n          COALESCE(\n            s.body_exec::jsonb->'asignaciones'->0->>'Supervisor',\n            s.body_exec::jsonb->'asignaciones'->0->>'supervisor',\n            s.body_exec::jsonb->'asignaciones'->0->>'id_user_supervisor',\n            s.body_exec::jsonb->'asignaciones'->0->>'id_user_supervisor_asignado',\n            ''\n          ) AS id_user_supervisor_txt,\n          COALESCE(\n            s.body_exec::jsonb->'asignaciones'->0->>'Tecnico',\n            s.body_exec::jsonb->'asignaciones'->0->>'Técnico',\n            s.body_exec::jsonb->'asignaciones'->0->>'tecnico',\n            s.body_exec::jsonb->'asignaciones'->0->>'id_user_tecnico',\n            s.body_exec::jsonb->'asignaciones'->0->>'id_user_tecnico_asignado',\n            ''\n          ) AS id_user_tecnico_txt\n        FROM vw_procesossurvey v\n        INNER JOIN tsrv_survey s ON s.id_survey = v.id_survey\n        WHERE DATE(v.fecha_plan_ini) >= DATE('$fecha_desde')\n          AND DATE(v.fecha_plan_fin) <= DATE('$fecha_hasta')\n          $filtro\n          $secatrib\n          $in\n      ),\n      typed AS (\n        SELECT\n          base.*,\n          CASE WHEN base.id_user_contratista_txt ~ '^[0-9]+$' THEN base.id_user_contratista_txt::int ELSE NULL END AS id_user_contratista,\n          CASE WHEN base.id_user_supervisor_txt ~ '^[0-9]+$' THEN base.id_user_supervisor_txt::int ELSE NULL END AS id_user_supervisor,\n          CASE WHEN base.id_user_tecnico_txt ~ '^[0-9]+$' THEN base.id_user_tecnico_txt::int ELSE NULL END AS id_user_tecnico\n        FROM base\n      )\n      SELECT\n        typed.*,\n        TRIM(\n          COALESCE(uc.name_frst, '') || ' ' ||\n          COALESCE(uc.name_sec, '') || ' ' ||\n          COALESCE(uc.apellido_pat, '') || ' ' ||\n          COALESCE(uc.apellido_mat, '')\n        ) AS nombre_contratista_asignado,\n        TRIM(\n          COALESCE(us.name_frst, '') || ' ' ||\n          COALESCE(us.name_sec, '') || ' ' ||\n          COALESCE(us.apellido_pat, '') || ' ' ||\n          COALESCE(us.apellido_mat, '')\n        ) AS nombre_supervisor_asignado,\n        TRIM(\n          COALESCE(ut.name_frst, '') || ' ' ||\n          COALESCE(ut.name_sec, '') || ' ' ||\n          COALESCE(ut.apellido_pat, '') || ' ' ||\n          COALESCE(ut.apellido_mat, '')\n        ) AS nombre_tecnico_asignado\n      FROM typed\n      LEFT JOIN tsec_users uc ON uc.id_user = typed.id_user_contratista\n      LEFT JOIN tsec_users us ON us.id_user = typed.id_user_supervisor\n      LEFT JOIN tsec_users ut ON ut.id_user = typed.id_user_tecnico\n      ORDER BY typed.id_survey\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerUsuarios",
    "tipo": "normal",
    "query": "select u.id_user, u.email, u.name_frst, u.name_sec, u.apellido_pat, u.apellido_mat, u.rut, u.id_empresa, emp.name_empresa, u.movil, u.activo, u.id_user_creacion, u.fecha_creacion, u.fecha_actualizacion, u.codi_user, COALESCE(u.name_frst, '') || ' ' || COALESCE(u.name_sec, '') || ' ' || COALESCE(u.apellido_pat, '') AS nombre_user, u.pass_hash_fes, u.flag_proc_enrol, u.json_data FROM tsec_users u LEFT JOIN tpar_empresas emp ON u.id_empresa = emp.id_empresa",
    "where": true
  },
  {
    "nombre": "/leandglobal/flujosAprobacion",
    "uri": "/leanglobal/flujosAprobacion",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": "select 1 valor from tsrv_survey ts",
    "datos": "SELECT ts.id_survey, ts.correlativo_contrato, fl.id_flow, ar.name_area, tt.name_tipo_srv, te.name_template_srv, te.codi_template_srv, te.desc_template_srv, py.nombre_proyecto, ts.id_empresa_cliente, ts.id_proyecto, em.name_empresa as name_empresa_cliente, ts.id_user, ts.longitud, ts.latitud, us.name_frst || ' ' || us.name_sec || ' ' || us.apellido_pat AS nombre_user, TO_CHAR(ts.fecha_plan_ini, 'yyyy-mm-dd') as fecha_plan_ini, TO_CHAR(ts.fecha_plan_fin, 'yyyy-mm-dd') as fecha_plan_fin, TO_CHAR(ts.fecha_real_ini, 'yyyy-mm-dd hh24:mi') as fecha_real_ini, TO_CHAR(ts.fecha_real_fin, 'yyyy-mm-dd hh24:mi') as fecha_real_fin, TO_CHAR(ts.fecha_ejec_fin, 'yyyy-mm-dd hh24:mi') as fecha_ejec_fin, TO_CHAR(ts.fecha_verif_fin, 'yyyy-mm-dd hh24:mi') as fecha_verif_fin, COALESCE(avance.pct_avance, 0) AS pct_avance, ts.estado_srv, CASE WHEN ts.fecha_real_fin IS NULL THEN CASE WHEN ts.fecha_plan_fin < CURRENT_DATE THEN 'Rojo' WHEN ts.fecha_plan_fin BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '1 day' THEN 'Amarillo' WHEN ts.fecha_plan_fin > CURRENT_DATE + INTERVAL '1 day' THEN 'Azul' ELSE 'Desconocido' END ELSE 'Verde' END AS estado_color FROM tsrv_survey ts JOIN tsrv_templates te ON ts.id_template = te.id_template JOIN tsrv_tipo_template tt ON ts.id_tipo_srv = tt.id_tipo_srv JOIN tpar_area ar ON tt.id_area = ar.id_area JOIN tpar_empresas em ON ts.id_empresa_cliente = em.id_empresa JOIN tpry_proyecto py ON ts.id_proyecto = py.id_proyecto JOIN tsec_users us ON ts.id_user = us.id_user JOIN tflw_flows fl ON ts.id_survey = fl.id_survey LEFT JOIN ( SELECT id_flow, CASE WHEN COUNT(*) = 0 THEN 0 ELSE ROUND( 100.0 * SUM( CASE WHEN UPPER(estado) = 'APROBADO' THEN 1 ELSE 0 END ) / COUNT(*) , 2) END AS pct_avance FROM tflw_flow_steps GROUP BY id_flow ) avance ON avance.id_flow = fl.id_flow WHERE DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde') AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta') ORDER BY ts.id_survey",
    "where": true
  },
  {
    "uri": "/leanglobal/flujosAprobacionSteps",
    "tipo": "normal",
    "query": "select fws.id_flow, fws.id_flow_stp, fws.flow_tmpl_step_orden, fws.flow_tmpl_step_fase, tmpl.flow_tmpl_step_name, fws.flag_equipo, fws.id_user, us.name_frst || ' ' || us.name_sec || ' ' || us.apellido_pat as nombre_user, fws.id_rol, fws.flow_step_obs, fws.fecha_event, fws.id_doc_in, fl1.name_doc_orig name_doc_orig_in, fl1.name_doc_interno name_doc_interno_in, fws.id_doc_out, fl2.name_doc_orig name_doc_orig_out, fl2.name_doc_interno name_doc_interno_out, fws.estado, fws.id_motivo_rechazo, rl.name_rol, mr.motivo_rechazo, COALESCE(fws.cargo, tmpl.cargo) as cargo, CASE WHEN COALESCE(fws.cargo, tmpl.cargo) IS NOT NULL AND TRIM(COALESCE(fws.cargo, tmpl.cargo)) != '' THEN true ELSE false END as flag_cargo from tflw_flow_steps fws left join tsec_users us on fws.id_user = us.id_user left join tsec_roles rl on fws.id_rol = rl.id_rol left join tflw_motivo_rechazo mr on fws.id_motivo_rechazo = mr.id_motivo_rechazo left join tfmg_file fl1 on fws.id_doc_in = fl1.id_doc left join tfmg_file fl2 on fws.id_doc_out = fl2.id_doc left join tflw_template_steps tmpl on fws.id_flow_tmpl_step = tmpl.id_flow_tmpl_step order by flow_tmpl_step_orden",
    "where": true
  },
  {
    "uri": "/leanglobal/obtnerMotivosRechazo",
    "tipo": "normal",
    "query": "select id_motivo_rechazo, id_empresa, motivo_rechazo from tflw_motivo_rechazo",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerRoles",
    "tipo": "normal",
    "query": "select id_rol, name_rol, description, flag_externo from tsec_roles",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerPermisos",
    "tipo": "normal",
    "query": "SELECT * FROM tsec_perm",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerUsuariosRoles",
    "tipo": "normal",
    "query": "select id_user, id_rol from tsec_user_roles",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/general/protocolosPlanificados",
    "uri": "/calidad/dashboard/general/protocolosPlanificados",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.id_area = 1 and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib ",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.id_area = 2 and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/general/protocolosAprobados",
    "uri": "/calidad/dashboard/general/protocolosAprobados",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.id_area = 1 and v.estado_srv = 'APROBADO' and (v.fecha_real_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_real_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib ",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.id_area = 2 and v.estado_srv = 'APROBADO' and  (v.fecha_real_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_real_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/general/protocolosRechazados",
    "uri": "/calidad/dashboard/general/protocolosRechazados",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.id_area = 1 and v.estado_srv = 'RECHAZADO' and (v.fecha_real_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_real_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.id_area = 2 and v.estado_srv = 'RECHAZADO' and  (v.fecha_real_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_real_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/general/protocolosPendientes",
    "uri": "/calidad/dashboard/general/protocolosPendientes",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.id_area = 1 and v.estado_srv not in ('APROBADO','RECHAZADO') and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib ",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.id_area = 2 and v.estado_srv not in ('APROBADO','RECHAZADO') and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/movimientoTierras",
    "uri": "/calidad/dashboard/familias/movimientoTierras",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Movimiento de tierras' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Movimiento de tierras' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/areaMecanica",
    "uri": "/calidad/dashboard/familias/areaMecanica",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Area Mecánica' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Area Mecánica' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/cierreReconstruccion",
    "uri": "/calidad/dashboard/familias/cierreReconstruccion",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Cierre y Restitución' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Cierre y Restitución' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/ensayosPruebas",
    "uri": "/calidad/dashboard/familias/ensayosPruebas",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Ensayos y Pruebas' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Ensayos y Pruebas' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/crucesTuneles",
    "uri": "/calidad/dashboard/familias/crucesTuneles",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Cruces y Túneles' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Cruces y Túneles' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/conexiones",
    "uri": "/calidad/dashboard/familias/conexiones",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Conexiones y Reparaciones' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Conexiones y Reparaciones' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/senalizacion",
    "uri": "/calidad/dashboard/familias/senalizacion",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Señalización y Control' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Señalización y Control' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/previas",
    "uri": "/calidad/dashboard/familias/previas",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Obras Previas' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Obras Previas' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/calidad/dashboard/familias/obras",
    "uri": "/calidad/dashboard/familias/obras",
    "comentario": "",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "SELECT COUNT(*) AS valor FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Obras Civiles' and (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_ini::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Obras Civiles' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') $filtro $secatrib GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "nombre": "/flow/general/cantidadFlujos",
    "uri": "/flow/general/cantidadFlujos",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT COUNT(*) AS valor FROM tflw_flows WHERE (fecha_inicio :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_cierre :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT (v.fecha_real_fin::timestamp)::date AS serie, COUNT(*) AS cantidad FROM vw_procesosSurvey v WHERE v.name_tipo_srv = 'Obras Civiles' and  (v.fecha_plan_ini::timestamp)::date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (v.fecha_plan_fin::timestamp)::date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD') GROUP BY serie ORDER BY serie",
    "where": true
  },
  {
    "uri": "/ma/kpi/medioAmbiente",
    "tipo": "indicador",
    "filtro": "id_empresa_cliente",
    "secatrib": "id_proyecto",
    "indicador": "\n      SELECT avg(desempeno_num) AS valor\n      FROM vw_ma_kpi_medio_ambiente\n      WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD')\n        AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')\n        $filtro\n        $secatrib\n    ",
    "datos": "\n      SELECT desempeno_num AS valor, fecha_real_ini AS fecha\n      FROM vw_ma_kpi_medio_ambiente\n      WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD')\n        AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')\n    ",
    "where": true
  },
  {
    "nombre": "/ma/kpi/medioAmbienteDocumentos",
    "uri": "/ma/kpi/medioAmbienteDocumentos",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT * FROM vw_ma_kpi_medio_ambiente_documentos WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT * FROM vw_ma_kpi_medio_ambiente_documentos WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "where": true
  },
  {
    "nombre": "/ma/kpi/evalDesemAm",
    "uri": "/ma/kpi/evalDesemAm",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT avg(promedio) AS valor FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT id_survey, promedio AS valor, mx_impactos_ma valor1, mx_legal valor2, politica valor3, plan_riesgos valor4, gest_amb valor5, fecha_real_ini, fecha_plan_ini, nombre, codigo, ejecutor, id_doc, estado_srv FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "where": true
  },
  {
    "nombre": "/ma/kpi/evalDesemAmMxImpMA",
    "uri": "/ma/kpi/evalDesemAmMxImpMA",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT avg(mx_impactos_ma) AS valor FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT id_survey, promedio AS valor, mx_impactos_ma valor1, mx_legal valor2, politica valor3, plan_riesgos valor4, gest_amb valor5, fecha_real_ini, fecha_plan_ini, nombre, codigo, ejecutor, id_doc, estado_srv FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "where": true
  },
  {
    "nombre": "/ma/kpi/evalDesemAmLegal",
    "uri": "/ma/kpi/evalDesemAmLegal",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT avg(mx_legal) AS valor FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT id_survey, promedio AS valor, mx_impactos_ma valor1, mx_legal valor2, politica valor3, plan_riesgos valor4, gest_amb valor5, fecha_real_ini, fecha_plan_ini, nombre, codigo, ejecutor, id_doc, estado_srv FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "where": true
  },
  {
    "nombre": "/ma/kpi/evalDesemAmPolitica",
    "uri": "/ma/kpi/evalDesemAmPolitica",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT avg(politica) valor FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT id_survey, politica valor, fecha_real_ini, fecha_plan_ini, nombre, codigo, ejecutor, id_doc, estado_srv FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "where": true
  },
  {
    "nombre": "/ma/kpi/evalDesemAmRiesgos",
    "uri": "/ma/kpi/evalDesemAmRiesgos",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT avg(plan_riesgos) AS valor FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT id_survey, plan_riesgos valor, gest_amb valor5, fecha_real_ini, fecha_plan_ini, nombre, codigo, ejecutor, id_doc, estado_srv FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "where": true
  },
  {
    "nombre": "/ma/kpi/evalDesemAmGestion",
    "uri": "/ma/kpi/evalDesemAmGestion",
    "comentario": "",
    "tipo": "indicador",
    "secatrib": "nombre",
    "teratrib": "edad",
    "in": "ciudad",
    "indicador": " SELECT avg(gest_amb) valor FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "datos": " SELECT id_survey, gest_amb valor, fecha_real_ini, fecha_plan_ini, nombre, codigo, ejecutor, id_doc, estado_srv FROM vw_ma_kpi_eval_desem_ambiental WHERE (fecha_real_ini :: timestamp) :: date >= TO_DATE('$fecha_desde', 'YYYY-MM-DD') AND (fecha_real_ini :: timestamp) :: date <= TO_DATE('$fecha_hasta', 'YYYY-MM-DD')",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerNortificaciones",
    "tipo": "normal",
    "query": "select id_notification, id_user_target, json_data, channels from tntf_notfqueue where estado = 'PENDING'",
    "where": true
  },
  {
    "nombre": "/leanglobal/seguridad/obtenerPersonalizados",
    "uri": "/leanglobal/seguridad/obtenerPersonalizados",
    "comentario": "Consulta de Personalizados",
    "tipo": "indicador",
    "secatrib": "id_empresa",
    "teratrib": "id_proyecto",
    "indicador": "select 1 valor",
    "datos": "SELECT p.id_personalizado, p.id_empresa_cliente, cli.name_empresa AS nombre_cliente, p.id_proyecto, pr.nombre_proyecto, COALESCE(us.name_frst || ' ' || us.name_sec || ' ' || us.apellido_pat, 'SIN USUARIO') AS nombre_user, p.periodo, p.id_rol, r.name_rol, p.cantidad_usuarios, p.fecha_inicio_plan, p.fecha_fin_plan, p.fecha_inicio_real, p.fecha_fin_real, p.porcentaje_avance, p.cantidad_actividades, p.actividades_programadas, p.actividades_terminadas, p.actividades_atrasadas, p.actividades_verificacion FROM tsrv_personalizados p JOIN tpar_empresas cli ON p.id_empresa_cliente = cli.id_empresa JOIN tpry_proyecto pr ON p.id_proyecto = pr.id_proyecto JOIN tsec_roles r ON p.id_rol = r.id_rol LEFT JOIN tsec_users us ON p.id_user_creacion = us.id_user WHERE p.fecha_inicio_plan >= TO_DATE('$fecha_desde', 'yyyy-mm-dd') AND p.fecha_fin_plan <= TO_DATE('$fecha_hasta', 'yyyy-mm-dd') $secatrib $teratrib $in "
  },
  {
    "uri": "/leanglobal/obtenerPeriodos",
    "tipo": "normal",
    "query": "select periodo, fecha_ini, fecha_fin, estado, id_usuario_creador, fecha_creacion from tsrv_periodos",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerActividadesSurvey",
    "tipo": "normal",
    "query": "SELECT ts.id_personalizado, ts.id_survey, te.name_template_srv, te.codi_template_srv, ts.id_user, COALESCE( NULLIF(CONCAT_WS(' ', us.name_frst, us.name_sec, us.apellido_pat), ''), 'SIN USUARIO' ) AS nombre_user, TO_CHAR(ts.fecha_plan_ini, 'YYYY-MM-DD') AS fecha_plan_ini, TO_CHAR(ts.fecha_real_fin, 'YYYY-MM-DD HH24:MI') AS fecha_real_fin, TO_CHAR(ts.fecha_verif_fin, 'YYYY-MM-DD HH24:MI') AS fecha_verif_fin, ts.estado_srv, CASE WHEN ts.fecha_real_fin IS NULL THEN CASE WHEN ts.fecha_plan_fin < CURRENT_DATE THEN 'Rojo' WHEN ts.fecha_plan_fin BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '1 day' THEN 'Amarillo' WHEN ts.fecha_plan_fin > CURRENT_DATE + INTERVAL '1 day' THEN 'Azul' ELSE 'Desconocido' END ELSE 'Verde' END AS estado_color, fl.name_doc_interno AS id_doc FROM tsrv_survey ts JOIN tsrv_templates te ON ts.id_template = te.id_template JOIN tsec_users us ON ts.id_user = us.id_user LEFT JOIN vw_flow_last_doc d ON ts.id_flow = d.id_flow LEFT JOIN tfmg_file fl ON d.max_id_doc = fl.id_doc WHERE ts.id_personalizado IS NOT NULL",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerEquiposProyectos",
    "tipo": "normal",
    "query": "SELECT * from tpry_equipo_proyecto",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerEquiposProyectosMiembros",
    "tipo": "normal",
    "query": "\n      SELECT\n        e.id_proyecto,\n        e.id_equipo_proyecto,\n        e.nombre_equipo,\n        e.descripcion_equipo,\n        e.estado_equipo,\n        e.id_usuario_lider,\n        m.id_user,\n        COALESCE(\n          NULLIF(CONCAT_WS(' ', u.name_frst, u.name_sec, u.apellido_pat), ''),\n          'SIN USUARIO'\n        ) AS nombre_user,\n        COALESCE(m.activo, false) AS activo\n      FROM tpry_equipo_proyecto e\n      LEFT JOIN tpry_equipo_miembro m\n        ON e.id_equipo_proyecto = m.id_equipo_proyecto\n      LEFT JOIN tsec_users u\n        ON m.id_user = u.id_user\n      ORDER BY e.id_equipo_proyecto DESC, nombre_user ASC\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerEquiposProyectosMiembrosFES",
    "tipo": "normal",
    "query": "SELECT COALESCE(e.id_proyecto, s.id_proyecto) AS id_proyecto, fes.id_equipo_proyecto, fes.id_usuario, COALESCE(NULLIF(TRIM(fes.nombre_participante), ''), NULLIF(CONCAT_WS(' ', u.name_frst, u.name_sec, u.apellido_pat), ''), 'SIN USUARIO') AS nombre_user, COALESCE(NULLIF(TRIM(fes.rut_participante), ''), u.rut, '-') AS rut_user, COALESCE(NULLIF(TRIM(fes.cargo_empresa), ''), u.json_data->>'cargo', 'Terracon') AS cargo_empresa, COALESCE(fes.es_externo, false) AS es_externo, COALESCE(fes.canal_envio, 'EMAIL') AS canal_envio, LEFT(COALESCE(fes.pass_hash_fes, ''), 12) AS hash_fes_corto, fes.id_flow, fes.id_flow_step, fes.estado_fes, fes.fecha_fes FROM tflw_fes_colectiva fes LEFT JOIN tpry_equipo_proyecto e ON e.id_equipo_proyecto = fes.id_equipo_proyecto LEFT JOIN tsec_users u ON fes.id_usuario = u.id_user LEFT JOIN tflw_flows fl ON fl.id_flow = fes.id_flow LEFT JOIN tsrv_survey s ON s.id_survey = fl.id_survey",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerGantts",
    "tipo": "normal",
    "query": "SELECT g.* from tpry_gantt g",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerGanttsTareas",
    "tipo": "normal",
    "query": "SELECT gt.* from tpry_gantt_tarea gt",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerGanttsTareasV2",
    "tipo": "normal",
    "query": "SELECT gt.* from tpry_gantt_tarea_V2 gt",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerGanttsTareasV3",
    "tipo": "normal",
    "query": "SELECT gt.* from tpry_gantt_tarea_V3 gt",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerTareasData",
    "tipo": "normal",
    "query": "\n      SELECT\n        t.id_tarea,\n        t.id_tarea_padre,\n        t.id_gantt,\n        t.id_proyecto,\n        t.nivel,\n        t.nombre_tarea,\n        t.unidad,\n        elemento ->> 'fecha' AS fecha,\n        elemento ->> 'value' AS value,\n        elemento ->> 'real' AS real,\n        t.json_data\n      FROM tpry_gantt_tarea AS t\n      LEFT JOIN LATERAL jsonb_array_elements(\n        CASE\n          WHEN jsonb_typeof(t.json_data::jsonb) = 'array' THEN t.json_data::jsonb\n          ELSE '[]'::jsonb\n        END\n      ) AS elemento ON true\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerTareasDataV2",
    "tipo": "normal",
    "query": "\n      SELECT\n        t.id_tarea,\n        t.id_tarea_padre,\n        t.id_gantt,\n        t.id_proyecto,\n        t.nivel,\n        t.nombre_tarea,\n        t.unidad,\n        elemento ->> 'fecha' AS fecha,\n        elemento ->> 'value' AS value,\n        elemento ->> 'real' AS real,\n        t.json_data\n      FROM tpry_gantt_tarea_V2 AS t\n      LEFT JOIN LATERAL jsonb_array_elements(\n        CASE\n          WHEN jsonb_typeof(t.json_data::jsonb) = 'array' THEN t.json_data::jsonb\n          ELSE '[]'::jsonb\n        END\n      ) AS elemento ON true\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerGanttPlanReal",
    "tipo": "normal",
    "query": "SELECT * from vw_gantt_avance_diario_v3",
    "where": true
  },
  {
    "uri": "/seg/kpi/seguridad",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "SELECT COUNT(*)::int AS valor FROM tsrv_survey ts WHERE ts.id_template = 143 $filtro $secatrib",
    "datos": "SELECT 'Brechas de Control' AS serie, COUNT(*)::int AS cantidad FROM tsrv_survey ts WHERE ts.id_template = 143 $filtro $secatrib",
    "where": true
  },
  {
    "uri": "/seg/kpi/personalizado",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "\n        SELECT\n\t\t\t\tCOUNT(*) AS valor\n        FROM vw_procesossurvey v\n\t\t\t  WHERE\n                v.id_area = 2\n                and v.id_personalizado is not null\n                and date(v.fecha_plan_ini) >= DATE('$fecha_desde')\n                and date(v.fecha_plan_fin) <= DATE('$fecha_hasta')\n                $filtro\n                $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\ta.id_area,\n\t\t\t\ta.name_area,\n\t\t\t\tt.name_tipo_srv, -- Este dato SIEMPRE saldrá\n\t\t\t\ttm.name_template_srv,  -- Este dato saldrá NULL si no existe template\n\t\t\t\tt.flag_personalizado\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t\t\tLEFT JOIN tsrv_tipo_template t   ON a.id_area = t.id_area\n\t\t\t\tLEFT JOIN tsrv_templates tm ON t.id_tipo_srv = tm.id_tipo_srv\n\t\t\tWHERE a.id_area = 2\n\t\t\tORDER BY a.id_area, t.name_tipo_srv, tm.name_template_srv\n\t\t",
    "where": true
  },
  {
    "uri": "/seg/kpi/accidentabilidad",
    "tipo": "indicador",
    "filtro": "i.id_empresa",
    "secatrib": "i.id_proyecto",
    "indicador": "SELECT COUNT(*)::int AS valor FROM tsst_accidentabilidad a INNER JOIN tsst_informes i ON a.id_informe = i.id_informe WHERE i.tipo_informe = 'SST' $filtro $secatrib",
    "datos": "SELECT COALESCE(NULLIF(TRIM(a.stp_ctp), ''), 'Sin Clasificar') AS serie, COUNT(*)::int AS cantidad FROM tsst_accidentabilidad a INNER JOIN tsst_informes i ON a.id_informe = i.id_informe WHERE i.tipo_informe = 'SST' $filtro $secatrib GROUP BY 1",
    "where": true
  },
  {
    "uri": "/seg/kpi/minsal",
    "tipo": "indicador",
    "filtro": "i.id_empresa",
    "secatrib": "i.id_proyecto",
    "indicador": "SELECT COALESCE(ROUND(AVG((p->>'real')::numeric * 100.0 / NULLIF((p->>'programado')::numeric, 0))), 0)::int AS valor FROM tsst_informes i CROSS JOIN LATERAL jsonb_array_elements(COALESCE(i.data_json->'protocolosMinsal', '[]'::jsonb)) p WHERE i.tipo_informe = 'SST' AND COALESCE((p->>'programado')::numeric, 0) > 0 $filtro $secatrib",
    "datos": "SELECT COALESCE(p->>'nombre', 'Protocolo') AS serie, COALESCE(ROUND(AVG((p->>'real')::numeric * 100.0 / NULLIF((p->>'programado')::numeric, 0))), 0)::int AS cantidad FROM tsst_informes i CROSS JOIN LATERAL jsonb_array_elements(COALESCE(i.data_json->'protocolosMinsal', '[]'::jsonb)) p WHERE i.tipo_informe = 'SST' AND COALESCE((p->>'programado')::numeric, 0) > 0 $filtro $secatrib GROUP BY 1",
    "where": true
  },
  {
    "uri": "/seg/kpi/capacitaciones",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "SELECT (SELECT COUNT(*)::int FROM tsrv_survey ts WHERE ts.id_template IN (82, 94, 194, 195) $filtro $secatrib) + (SELECT COALESCE(SUM(jsonb_array_length(COALESCE(i.data_json->'capacitaciones', '[]'::jsonb))), 0)::int FROM tsst_informes i WHERE i.tipo_informe = 'SST') AS valor",
    "datos": "SELECT COALESCE(c->>'nombre', 'Capacitación') AS serie, COUNT(*)::int AS cantidad FROM tsst_informes i CROSS JOIN LATERAL jsonb_array_elements(COALESCE(i.data_json->'capacitaciones', '[]'::jsonb)) c WHERE i.tipo_informe = 'SST' GROUP BY 1",
    "where": true
  },
  {
    "uri": "/seg/kpi/campanas",
    "tipo": "indicador",
    "filtro": "i.id_empresa",
    "secatrib": "i.id_proyecto",
    "indicador": "SELECT COUNT(*)::int AS valor FROM tsst_informes i CROSS JOIN LATERAL jsonb_array_elements(COALESCE(i.data_json->'campanasSST', '[]'::jsonb)) c WHERE i.tipo_informe = 'SST' AND TRIM(COALESCE(c->>'nombre', '')) <> '' $filtro $secatrib",
    "datos": "SELECT COALESCE(c->>'nombre', 'Campaña') AS serie, 1 AS cantidad FROM tsst_informes i CROSS JOIN LATERAL jsonb_array_elements(COALESCE(i.data_json->'campanasSST', '[]'::jsonb)) c WHERE i.tipo_informe = 'SST' AND TRIM(COALESCE(c->>'nombre', '')) <> '' $filtro $secatrib",
    "where": true
  },
  {
    "uri": "/seg/kpi/auditoria",
    "tipo": "indicador",
    "filtro": "i.id_empresa",
    "secatrib": "i.id_proyecto",
    "indicador": "SELECT COUNT(*)::int AS valor FROM tsst_informes i WHERE i.tipo_informe = 'AUDITORIA' $filtro $secatrib",
    "datos": "SELECT i.id_periodo AS serie, COALESCE((i.data_json->'metricas_auditoria'->>'cumplimiento_pct')::int, 0) AS cantidad FROM tsst_informes i WHERE i.tipo_informe = 'AUDITORIA' $filtro $secatrib ORDER BY i.fecha_creacion DESC LIMIT 12",
    "where": true
  },
  {
    "uri": "/seg/kpi/personalizadoPctCumplimPers",
    "tipo": "indicador",
    "filtro": "v.id_empresa_cliente",
    "secatrib": "v.id_proyecto",
    "indicador": "\n        SELECT\n\t\t\t\t1 AS valor\n        FROM vw_procesossurvey v\n\t\t\t  WHERE\n                1 = 1\n\t\t",
    "datos": "\n        SELECT\n            -- Agrupadores principales del plan de trabajo\n            t.id_personalizado,\n            t.periodo,\n            t.id_rol,\n            -- Agrupadores por ejecución (Usuario y Protocolo)\n            v.nombre_user,\n            v.id_user,\n            -- 1. Inspecciones Planificadas (Total)\n            COUNT(v.id_survey) AS cantidad_inspecciones_planificadas,\n            -- 2. Inspecciones Terminadas (v.estado = 'APROBADO')\n            COUNT(CASE WHEN v.estado_srv = 'APROBADO' THEN v.id_survey END) AS cantidad_inspecciones_terminadas,\n            -- 3. Inspecciones Atrasadas (v.estado_color = 'Rojo')\n            COUNT(CASE WHEN v.estado_color = 'Rojo' THEN v.id_survey END) AS cantidad_inspecciones_atrasadas,\n            -- 4. Inspecciones Pendientes (v.estado != 'APROBADO' AND NO es Terminada/Aprobada)\n            -- Asumo que cualquier estado que NO sea 'APROBADO' es considerado \"Pendiente\" o en proceso.\n            COUNT(CASE WHEN v.estado_srv <> 'APROBADO' THEN v.id_survey END) AS cantidad_inspecciones_pendientes,\n            -- 5. Porcentaje de Cumplimiento (Terminadas / Planificadas)\n            CAST(\n                (COUNT(CASE WHEN v.estado_srv = 'APROBADO' THEN v.id_survey END) * 100.0) /\n                NULLIF(COUNT(v.id_survey), 0)\n            AS DECIMAL(5, 2)) AS porcentaje_cumplimiento\n        FROM\n            tsrv_personalizados t\n        JOIN\n            vw_procesossurvey v ON t.id_personalizado = v.id_personalizado\n            WHERE\n            DATE(v.fecha_plan_ini) >= DATE('$fecha_desde')\n            AND DATE(v.fecha_plan_fin) <= DATE('$fecha_hasta')\n            $filtro\n            $secatrib\n        GROUP BY\n            t.id_personalizado,\n            t.periodo,\n            t.id_rol,\n            v.nombre_user,\n            v.id_user\n        ORDER BY\n            t.id_personalizado,\n            v.nombre_user;\n\n\t\t",
    "where": true
  },
  {
    "uri": "/seg/kpi/personalizadoPctCumplimPersSurv",
    "tipo": "normal",
    "query": "\n      SELECT\n          -- Agrupadores principales del plan de trabajo\n          t.id_personalizado,\n          t.periodo,\n          t.id_rol,\n\n          -- Agrupadores por ejecución (Usuario y Protocolo)\n          v.nombre_user,\n          v.id_user,\n          v.name_template_srv,\n\n          -- 1. Inspecciones Planificadas (Total)\n          COUNT(v.id_survey) AS cantidad_inspecciones_planificadas,\n\n          -- 2. Inspecciones Terminadas (v.estado = 'APROBADO')\n          COUNT(CASE WHEN v.estado_srv = 'APROBADO' THEN v.id_survey END) AS cantidad_inspecciones_terminadas,\n\n          -- 3. Inspecciones Atrasadas (v.estado_color = 'Rojo')\n          COUNT(CASE WHEN v.estado_color = 'Rojo' THEN v.id_survey END) AS cantidad_inspecciones_atrasadas,\n\n          -- 4. Inspecciones Pendientes (v.estado != 'APROBADO' AND NO es Terminada/Aprobada)\n          -- Asumo que cualquier estado que NO sea 'APROBADO' es considerado \"Pendiente\" o en proceso.\n          COUNT(CASE WHEN v.estado_srv <> 'APROBADO' THEN v.id_survey END) AS cantidad_inspecciones_pendientes,\n\n          -- 5. Porcentaje de Cumplimiento (Terminadas / Planificadas)\n          CAST(\n              (COUNT(CASE WHEN v.estado_srv = 'APROBADO' THEN v.id_survey END) * 100.0) /\n              NULLIF(COUNT(v.id_survey), 0)\n          AS DECIMAL(5, 2)) AS porcentaje_cumplimiento\n      FROM\n          tsrv_personalizados t\n      JOIN\n          vw_procesossurvey v ON t.id_personalizado = v.id_personalizado\n      -- Filtros Opcionales: Puedes añadir WHERE aquí para limitar por fechas o estados si lo necesitas.\n      -- WHERE\n          -- t.id_personalizado = 123\n      GROUP BY\n          t.id_personalizado,\n          t.periodo,\n          t.id_rol,\n          v.nombre_user,\n          v.id_user,\n          v.name_template_srv\n      ORDER BY\n          t.id_personalizado,\n          v.nombre_user,\n          v.name_template_srv\n\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/kpi/calidad",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 1\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/kpi/avance",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 4\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/kpi/seguridad",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 2\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/kpi/medioAmbiente",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 3\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/gestion/aprobados",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.estado_srv = 'APROBADO'\n        and ts.id_area not in (5,6,7)\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/gestion/rechazados",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.estado_srv = 'RECHAZADO'\n        and ts.id_area not in (5,6,7)\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/gestion/pendientesAprobacion",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.estado_srv = 'VERIFICACION'\n        and ts.id_area not in (5,6,7)\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/general/dashboard/gestion/pendientesEjecucion",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n\t\t\tSELECT\n        COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.estado_srv in ('Ejecución', 'Creado', 'Pre Creado')\n        and ts.id_area not in (5,6,7)\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n\t\t",
    "datos": "\n\t\t\tSELECT\n\t\t\t\t1\n\t\t\tFROM\n\t\t\t\ttpar_area a\n\t\t",
    "where": true
  },
  {
    "uri": "/seg/tabla/capacitaciones",
    "tipo": "normal",
    "query": "\n      SELECT\n          *\n      FROM\n          tsrv_personalizados t\n\t\t",
    "where": true
  },
  {
    "uri": "/seg/informacion/estadistica",
    "tipo": "normal",
    "query": "\n      SELECT\n          *\n      FROM\n          tsrv_personalizados t\n\t\t",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerTipoProyecto",
    "tipo": "normal",
    "query": "SELECT * FROM tpry_tipo where id_proyecto_tipo <> -1"
  },
  {
    "uri": "/leanglobal/obtenerEstadoProyecto",
    "tipo": "normal",
    "query": "SELECT * FROM tpry_estado"
  },
  {
    "uri": "/leanglobal/obtenerProyectoUser",
    "tipo": "normal",
    "query": "\n        SELECT DISTINCT\n        p.id_proyecto,\n        p.nombre_proyecto,\n        ep.id_equipo_proyecto,\n        ep.nombre_equipo,\n        em.id_equipo_miembro,\n        em.id_user,\n        ur.id_rol,\n        ro.name_rol\n      FROM\n          tpry_proyecto p\n          LEFT JOIN\n              tpry_equipo_proyecto ep ON p.id_proyecto = ep.id_proyecto\n          LEFT JOIN\n              tpry_equipo_miembro em ON ep.id_equipo_proyecto = em.id_equipo_proyecto\n          LEFT JOIN\n              tsec_user_roles ur ON em.id_user = ur.id_user\n          LEFT JOIN\n              tsec_roles ro ON ur.id_rol = ro.id_rol\n      WHERE\n          (\n              ro.name_rol LIKE '%_EJEC' OR\n              ro.name_rol LIKE '%_VERIF' OR\n              ro.name_rol LIKE '%_APRB'\n          )\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerTFMGFile",
    "tipo": "normal",
    "query": "SELECT * FROM tfmg_file",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerCNXLoad",
    "tipo": "normal",
    "query": "SELECT L.*, F.*  FROM tfmg_cnx_load L LEFT JOIN tfmg_file F ON L.id_doc = F.id_doc",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerPersonalExterno",
    "tipo": "normal",
    "query": "SELECT u.*, e.name_empresa AS contratista, e.name_empresa, f.name_doc_interno as photo_filename, json_agg(ur.id_rol) as roles_ids FROM tsec_users u JOIN tpar_empresas e ON u.id_empresa = e.id_empresa LEFT JOIN tfmg_file f ON (u.json_data->>'id_doc_photo')::integer = f.id_doc LEFT JOIN tsec_user_roles ur ON u.id_user = ur.id_user WHERE (e.flag_externo = true OR u.id_empresa = 2) GROUP BY u.id_user, e.name_empresa, f.name_doc_interno",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerEquiposMoviles",
    "tipo": "normal",
    "query": "\n      SELECT\n          e.id_equipo,\n          e.marca,\n          e.modelo,\n          e.numero_serie,\n          e.tipo_equipo as elemento,\n          e.json_data->>'patente' as patente,\n          e.json_data->>'id_usuario_asignado' as id_usuario_asignado,\n          CONCAT(u.name_frst, ' ', u.apellido_pat) as nombre,\n          e.json_data,\n          e.observaciones,\n          e.estado\n      FROM\n          tequ_equipo e\n          LEFT JOIN tsec_users u ON NULLIF(e.json_data->>'id_usuario_asignado', '')::integer = u.id_user\n      WHERE\n          e.tipo_equipo = 'EQUIPO MOVIL'\n      ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerDocumentacionResumen",
    "tipo": "normal",
    "query": "\n      SELECT\n          id_equipo,\n          id_acreditacion,\n          registro_acreditacion,\n          fecha_prox_calibracion,\n          json_data\n      FROM tequ_documentacion_equipo\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerHistoricoConexion",
    "tipo": "normal",
    "query": "\n      SELECT *\n      FROM tcnx_historico\n    ",
    "where": true
  },
  {
    "uri": "/conexion/documentos/total",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) as valor\n      FROM tequ_equipo\n      WHERE tipo_equipo = 'EQUIPO MOVIL'\n      ",
    "datos": "\n      SELECT 'Total' as serie, COUNT(*) as cantidad\n      FROM tequ_equipo\n      WHERE tipo_equipo = 'EQUIPO MOVIL'\n      GROUP BY serie\n      ",
    "where": true
  },
  {
    "uri": "/conexion/documentos/vigentes",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) as valor\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE e.tipo_equipo = 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion > CURRENT_DATE + INTERVAL '30 days'\n      ",
    "datos": "\n      SELECT\n        (COALESCE(e.marca,'') || ' ' || COALESCE(e.modelo,'') || ' (' || COALESCE(e.json_data->>'patente','?') || ')') as serie,\n        (d.fecha_prox_calibracion - CURRENT_DATE)::int as cantidad\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE e.tipo_equipo = 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion > CURRENT_DATE + INTERVAL '30 days'\n      ORDER BY cantidad ASC LIMIT 20\n      ",
    "where": true
  },
  {
    "uri": "/conexion/documentos/porvencer",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) as valor\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE e.tipo_equipo = 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'\n      ",
    "datos": "\n      SELECT\n        (COALESCE(e.marca,'') || ' ' || COALESCE(e.modelo,'') || ' (' || COALESCE(e.json_data->>'patente','?') || ')') as serie,\n        (d.fecha_prox_calibracion - CURRENT_DATE)::int as cantidad\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE e.tipo_equipo = 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'\n      ORDER BY cantidad ASC LIMIT 20\n      ",
    "where": true
  },
  {
    "uri": "/conexion/documentos/vencidos",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) as valor\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE e.tipo_equipo = 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion < CURRENT_DATE\n      ",
    "datos": "\n      SELECT\n        (COALESCE(e.marca,'') || ' ' || COALESCE(e.modelo,'') || ' (' || COALESCE(e.json_data->>'patente','?') || ')') as serie,\n        ABS(d.fecha_prox_calibracion - CURRENT_DATE)::int as cantidad\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE e.tipo_equipo = 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion < CURRENT_DATE\n      ORDER BY cantidad DESC LIMIT 20\n      ",
    "where": true
  },
  {
    "uri": "/conexion/planificacion/total",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n    ",
    "datos": "\n      SELECT 'Total Plan' AS serie, COUNT(*) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/planificacion/ejecutado",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        AND ts.fecha_real_fin IS NOT NULL\n        $filtro\n        $secatrib\n    ",
    "datos": "\n      SELECT 'Ejecutado' AS serie, COUNT(*) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        AND ts.fecha_real_fin IS NOT NULL\n        $filtro\n        $secatrib\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/planificacion/pendiente",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        AND ts.fecha_real_fin IS NULL\n        $filtro\n        $secatrib\n    ",
    "datos": "\n      SELECT 'Pendiente' AS serie, COUNT(*) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        AND ts.fecha_real_fin IS NULL\n        $filtro\n        $secatrib\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/planificacion/avance",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "\n      SELECT\n        ROUND(\n          COALESCE(\n            (\n              SUM(CASE WHEN ts.fecha_real_fin IS NOT NULL THEN 1 ELSE 0 END) * 100.0\n            ) / NULLIF(COUNT(*), 0),\n            0\n          ),\n          2\n        ) AS valor\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n    ",
    "datos": "\n      SELECT 'Avance' AS serie,\n             ROUND(\n               COALESCE(\n                 (\n                   SUM(CASE WHEN ts.fecha_real_fin IS NOT NULL THEN 1 ELSE 0 END) * 100.0\n                 ) / NULLIF(COUNT(*), 0),\n                 0\n               ),\n               2\n             ) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE ts.id_area = 8\n        AND COALESCE(ts.id_template, 0) <> 153\n        AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n        AND DATE(ts.fecha_plan_fin) <= DATE('$fecha_hasta')\n        $filtro\n        $secatrib\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/personal/total",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n    ",
    "datos": "\n      SELECT 'Total Personal' AS serie, COUNT(*) AS cantidad\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/personal/vigentes",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n        AND UPPER(COALESCE(u.json_data->'examenAltura'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'clase3'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'soldadura'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'licenciaConducir'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'cedulaIdentidad'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n    ",
    "datos": "\n      SELECT 'Doc Vigentes' AS serie, COUNT(*) AS cantidad\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n        AND UPPER(COALESCE(u.json_data->'examenAltura'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'clase3'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'soldadura'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'licenciaConducir'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n        AND UPPER(COALESCE(u.json_data->'cedulaIdentidad'->>'estado', 'NA')) NOT IN ('VENCIDO', 'POR VENCER')\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/personal/porvencer",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n        AND (\n          UPPER(COALESCE(u.json_data->'examenAltura'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'clase3'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'soldadura'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'licenciaConducir'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'cedulaIdentidad'->>'estado', 'NA')) = 'POR VENCER'\n        )\n    ",
    "datos": "\n      SELECT 'Por Vencer' AS serie, COUNT(*) AS cantidad\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n        AND (\n          UPPER(COALESCE(u.json_data->'examenAltura'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'clase3'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'soldadura'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'licenciaConducir'->>'estado', 'NA')) = 'POR VENCER'\n          OR UPPER(COALESCE(u.json_data->'cedulaIdentidad'->>'estado', 'NA')) = 'POR VENCER'\n        )\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/personal/vencidos",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n        AND (\n          UPPER(COALESCE(u.json_data->'examenAltura'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'clase3'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'soldadura'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'licenciaConducir'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'cedulaIdentidad'->>'estado', 'NA')) = 'VENCIDO'\n        )\n    ",
    "datos": "\n      SELECT 'Vencidos' AS serie, COUNT(*) AS cantidad\n      FROM tsec_users u\n      JOIN tpar_empresas e ON e.id_empresa = u.id_empresa\n      WHERE e.flag_externo = true\n        AND (\n          UPPER(COALESCE(u.json_data->'examenAltura'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'clase3'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'soldadura'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'licenciaConducir'->>'estado', 'NA')) = 'VENCIDO'\n          OR UPPER(COALESCE(u.json_data->'cedulaIdentidad'->>'estado', 'NA')) = 'VENCIDO'\n        )\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/asistencia/total",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n    ",
    "datos": "\n      SELECT 'Total Asistencia' AS serie, COUNT(*) AS cantidad\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/asistencia/vigentes",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n        AND UPPER(COALESCE((f.json_data::jsonb->>'estado'), 'COMPLETADO')) IN ('COMPLETADO', 'APROBADO')\n    ",
    "datos": "\n      SELECT 'Doc Vigentes' AS serie, COUNT(*) AS cantidad\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n        AND UPPER(COALESCE((f.json_data::jsonb->>'estado'), 'COMPLETADO')) IN ('COMPLETADO', 'APROBADO')\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/asistencia/porvencer",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n        AND UPPER(COALESCE((f.json_data::jsonb->>'estado'), '')) = 'PENDIENTE'\n    ",
    "datos": "\n      SELECT 'Por Vencer' AS serie, COUNT(*) AS cantidad\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n        AND UPPER(COALESCE((f.json_data::jsonb->>'estado'), '')) = 'PENDIENTE'\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/asistencia/vencidos",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n        AND UPPER(COALESCE((f.json_data::jsonb->>'estado'), '')) = 'RECHAZADO'\n    ",
    "datos": "\n      SELECT 'Vencidos' AS serie, COUNT(*) AS cantidad\n      FROM tfmg_file f\n      WHERE UPPER(COALESCE(f.tipo_documento, '')) = 'REGISTRO DE ASISTENCIA'\n        AND UPPER(COALESCE((f.json_data::jsonb->>'estado'), '')) = 'RECHAZADO'\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/equipamiento/total",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tequ_equipo e\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n    ",
    "datos": "\n      SELECT 'Total Equipamiento' AS serie, COUNT(*) AS cantidad\n      FROM tequ_equipo e\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/equipamiento/vigentes",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion > CURRENT_DATE + INTERVAL '30 days'\n    ",
    "datos": "\n      SELECT 'Doc Vigentes' AS serie, COUNT(*) AS cantidad\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion > CURRENT_DATE + INTERVAL '30 days'\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/equipamiento/porvencer",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'\n    ",
    "datos": "\n      SELECT 'Por Vencer' AS serie, COUNT(*) AS cantidad\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days'\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/equipamiento/vencidos",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion < CURRENT_DATE\n    ",
    "datos": "\n      SELECT 'Vencidos' AS serie, COUNT(*) AS cantidad\n      FROM tequ_documentacion_equipo d\n      JOIN tequ_equipo e ON d.id_equipo = e.id_equipo\n      WHERE UPPER(COALESCE(e.tipo_equipo, '')) <> 'EQUIPO MOVIL'\n        AND d.fecha_prox_calibracion < CURRENT_DATE\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/reclamos/total",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n    ",
    "datos": "\n      SELECT 'Total Reclamos' AS serie, COUNT(*) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/reclamos/cerrados",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n        AND UPPER(COALESCE(ts.estado_srv, '')) IN ('APROBADO', 'CERRADO', 'TERMINADO', 'COMPLETADO')\n    ",
    "datos": "\n      SELECT 'Cerrados' AS serie, COUNT(*) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n        AND UPPER(COALESCE(ts.estado_srv, '')) IN ('APROBADO', 'CERRADO', 'TERMINADO', 'COMPLETADO')\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/reclamos/proceso",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n        AND UPPER(COALESCE(ts.estado_srv, '')) NOT IN ('APROBADO', 'CERRADO', 'TERMINADO', 'COMPLETADO')\n        AND (ts.fecha_plan_fin IS NULL OR DATE(ts.fecha_plan_fin) >= CURRENT_DATE)\n    ",
    "datos": "\n      SELECT 'En Proceso' AS serie, COUNT(*) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n        AND UPPER(COALESCE(ts.estado_srv, '')) NOT IN ('APROBADO', 'CERRADO', 'TERMINADO', 'COMPLETADO')\n        AND (ts.fecha_plan_fin IS NULL OR DATE(ts.fecha_plan_fin) >= CURRENT_DATE)\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/conexion/reclamos/vencidos",
    "tipo": "indicador",
    "filtro": "1=1",
    "secatrib": "1=1",
    "indicador": "\n      SELECT COUNT(*) AS valor\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n        AND UPPER(COALESCE(ts.estado_srv, '')) NOT IN ('APROBADO', 'CERRADO', 'TERMINADO', 'COMPLETADO')\n        AND ts.fecha_plan_fin IS NOT NULL\n        AND DATE(ts.fecha_plan_fin) < CURRENT_DATE\n    ",
    "datos": "\n      SELECT 'Vencidos' AS serie, COUNT(*) AS cantidad\n      FROM vw_procesossurvey ts\n      WHERE COALESCE(ts.id_template, 0) = 153\n        AND UPPER(COALESCE(ts.estado_srv, '')) NOT IN ('APROBADO', 'CERRADO', 'TERMINADO', 'COMPLETADO')\n        AND ts.fecha_plan_fin IS NOT NULL\n        AND DATE(ts.fecha_plan_fin) < CURRENT_DATE\n      GROUP BY serie\n    ",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerCargos",
    "datos": "SELECT id_cargo, id_empresa, nombre_cargo FROM tsec_cargos ORDER BY nombre_cargo ASC",
    "fase": "DEV",
    "indicador": "SELECT 0 AS valor",
    "tipo": "indicador",
    "tiempo": 0
  },
  {
    "uri": "/leanglobal/vistaIRL",
    "tipo": "normal",
    "query": "select * from vw_irl_docs",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerUsuariosPorProyecto",
    "tipo": "normal",
    "query": "SELECT p.id_proyecto, p.nombre_proyecto, COUNT(DISTINCT em.id_user) as total_usuarios FROM tpry_proyecto p LEFT JOIN tpry_equipo_proyecto ep ON p.id_proyecto = ep.id_proyecto LEFT JOIN tpry_equipo_miembro em ON ep.id_equipo_proyecto = em.id_equipo_proyecto AND em.activo = true GROUP BY p.id_proyecto, p.nombre_proyecto ORDER BY total_usuarios DESC",
    "where": false
  },
  {
    "uri": "/leanglobal/obtenerEquipoAcreditacion",
    "tipo": "normal",
    "query": "SELECT\n                e.*,\n                c_last.*\n              FROM tequ_equipo e\n              JOIN LATERAL (\n                SELECT c.*\n                FROM tequ_documentacion_equipo c\n                WHERE c.id_equipo = e.id_equipo\n                ORDER BY c.fecha_registro DESC, c.id_acreditacion DESC\n                LIMIT 1\n              ) c_last ON true;",
    "where": false
  },
  {
    "uri": "/leanglobal/obtenerFlujoTemplates",
    "tipo": "normal",
    "query": "select id_flow_tmpl, flow_tmpl_name, flow_tmpl_desc, COALESCE(flag_cargo, false) as flag_cargo from tflw_templates",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerFlujoTemplateSteps",
    "tipo": "normal",
    "query": "select ts.id_flow_tmpl, ts.id_flow_tmpl_step, ts.flow_tmpl_step_name, ts.flow_tmpl_step_orden, ts.id_rol, rl.name_rol, ts.cargo, ts.flag_equipo, ts.flag_flow_fin, fl.flag_cargo from tflw_template_steps ts left join tflw_templates fl on ts.id_flow_tmpl = fl.id_flow_tmpl left join tsec_roles rl on ts.id_rol = rl.id_rol order by ts.flow_tmpl_step_orden",
    "where": true
  },
  {
    "uri": "/leanglobal/obtenerTemplatesAutonomos",
    "tipo": "normal",
    "query": "SELECT t.id_template, t.name_template_srv, t.codi_template_srv, t.desc_template_srv, t.id_tipo_srv, t.id_flow_tmpl, t.flag_autonomo, t.flag_cargo, t.header_seed, t.body_seed, t.approval_seed, tt.name_tipo_srv, ar.id_area, ar.name_area FROM tsrv_templates t JOIN tsrv_tipo_template tt ON t.id_tipo_srv = tt.id_tipo_srv JOIN tpar_area ar ON tt.id_area = ar.id_area WHERE t.flag_autonomo = true ORDER BY ar.name_area, tt.name_tipo_srv, t.name_template_srv",
    "where": true
  },
  {
    "nombre": "/leanglobal/kpisConexionConsolidado",
    "uri": "/leanglobal/kpisConexionConsolidado",
    "tipo": "indicador",
    "filtro": "ts.id_empresa_cliente",
    "secatrib": "ts.id_proyecto",
    "indicador": "select 1 valor from tsrv_survey ts",
    "cumplimiento": "select 1 valor from tsrv_survey ts",
    "datos": "\nWITH survey_attrs AS (\n  SELECT \n    ts.id_survey,\n    MAX(CASE WHEN attr->>'label' IN ('nmro orden MG', 'ORDEN') THEN attr->>'value' END) as orden,\n    MAX(CASE WHEN attr->>'label' IN ('Proyecto', 'PROYECTO') THEN attr->>'value' END) as proyecto,\n    MAX(CASE WHEN attr->>'label' IN ('Tipo', 'TIPO') THEN attr->>'value' END) as tipo,\n    MAX(CASE WHEN attr->>'label' IN ('Comuna', 'COMUNA') THEN attr->>'value' END) as comuna,\n    MAX(CASE WHEN attr->>'label' IN ('Dirección', 'DIRECCION', 'Direccion') THEN attr->>'value' END) as direccion,\n    MAX(CASE WHEN attr->>'label' IN ('CONTRATISTA', 'Contratista') THEN attr->>'value' END) as contratista,\n    MAX(CASE WHEN attr->>'label' IN ('VALOR SERVICIO', 'VALOR SERVCIO', 'Valor Servicio') THEN attr->>'value' END) as valor_servicio\n  FROM tsrv_survey ts,\n       jsonb_array_elements(COALESCE(ts.body_exec->'segmentos', '[]'::jsonb)) seg,\n       jsonb_array_elements(COALESCE(seg->'attributes', '[]'::jsonb)) attr\n  WHERE ts.id_template = 110\n    AND DATE(ts.fecha_plan_ini) >= DATE('$fecha_desde')\n    AND DATE(ts.fecha_plan_ini) <= DATE('$fecha_hasta')\n    AND (ts.id_survey_padre IS NULL OR ts.id_survey_padre = 0)\n  GROUP BY ts.id_survey\n),\nhijos_ranked AS (\n  SELECT \n    h.id_survey_padre,\n    h.id_survey as id_survey_hijo,\n    h.estado_srv as estado_hijo,\n    h.id_user as id_user_hijo,\n    ROW_NUMBER() OVER (PARTITION BY h.id_survey_padre ORDER BY h.id_survey DESC) as rn\n  FROM tsrv_survey h\n  WHERE h.id_survey_padre > 0\n)\nSELECT \n  p.id_survey,\n  COALESCE(sa.orden, '-') as orden,\n  COALESCE(sa.proyecto, '-') as proyecto,\n  COALESCE(sa.tipo, '-') as tipo,\n  CASE \n    WHEN sa.proyecto ILIKE '%CSC%' OR sa.proyecto ILIKE '%CONSUMO%' THEN true \n    ELSE false \n  END as es_csc,\n  COALESCE(sa.comuna, '-') as comuna,\n  COALESCE(sa.direccion, '-') as direccion,\n  COALESCE(sa.contratista, 'Terracon') as contratista,\n  COALESCE(NULLIF(sa.valor_servicio, ''), '0') as valor_servicio,\n  CASE \n    WHEN p.estado_srv IS NOT NULL AND p.estado_srv != '' AND p.estado_srv != '-' THEN p.estado_srv\n    WHEN hr.estado_hijo IS NOT NULL AND hr.estado_hijo != '' AND hr.estado_hijo != '-' THEN hr.estado_hijo\n    ELSE 'Por Visitar'\n  END as estado_consolidado,\n  COALESCE(\n    TRIM(uh.name_frst || ' ' || uh.apellido_pat),\n    TRIM(up.name_frst || ' ' || up.apellido_pat),\n    'Sin Asignar'\n  ) as nombre_tecnico,\n  to_char(p.fecha_plan_ini, 'YYYY-MM-DD') as fecha_asignacion,\n  to_char(p.fecha_plan_ini, 'YYYY-MM-DD') as fecha_tabla\nFROM tsrv_survey p\nLEFT JOIN survey_attrs sa ON p.id_survey = sa.id_survey\nLEFT JOIN hijos_ranked hr ON p.id_survey = hr.id_survey_padre AND hr.rn = 1\nLEFT JOIN tsec_users uh ON hr.id_user_hijo = uh.id_user\nLEFT JOIN tsec_users up ON p.id_user = up.id_user\nWHERE p.id_template = 110\n  AND DATE(p.fecha_plan_ini) >= DATE('$fecha_desde')\n  AND DATE(p.fecha_plan_ini) <= DATE('$fecha_hasta')\n  AND (p.id_survey_padre IS NULL OR p.id_survey_padre = 0)\nORDER BY p.id_survey DESC\n",
    "where": true
  }
];
