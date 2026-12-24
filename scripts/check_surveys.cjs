const axios = require('axios');

const api = axios.create({
  baseURL: 'https://servidor.leanglobal.cl/lean-services-dev/api',
});

async function run() {
  try {
    const params = {
      fecha_desde: '2026-06-01',
      fecha_hasta: '2026-06-05',
      'ts.id_proyecto': 1,
      'ts.id_template': 87
    };
    console.log('Fetching processes surveys...');
    const { data } = await api.get('/servicio/leanglobal/procesosSurveyV3', { params });
    const list = data?.datos ?? data ?? [];
    console.log('Surveys count:', list.length);
    for (const s of list) {
      console.log(`Survey ID: ${s.id_survey}, Date: ${s.fecha_plan_ini || s.fecha_real_ini}, User: ${s.user_name || s.id_usuario}, State: ${s.flow_state || s.id_flow_state}`);
    }
  } catch (err) {
    console.error('Error:', err.message);
  }
}

run();
