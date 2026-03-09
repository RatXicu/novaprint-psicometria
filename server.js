const express = require('express');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { loadDB, saveDB, initDB } = require('./src/database');
const { scoreMFC, scoreSJT, scoreIAT, scoreLikert, computeFitScore } = require('./src/scoring');

const app = express();
app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Initialize DB on first run
let db = loadDB();

// ============================================================
// AUTH
// ============================================================
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ error: 'Credenciales incorrectas' });
  res.json({ id: user.id, name: user.name, role: user.role, planta: user.planta });
});

// ============================================================
// POSITIONS & PROFILES
// ============================================================
app.get('/api/positions', (req, res) => {
  const { planta } = req.query;
  let positions = db.positions;
  if (planta && planta !== 'Todas') positions = positions.filter(p => p.planta === planta);
  res.json(positions);
});

app.get('/api/profile/:familia/:nivel', (req, res) => {
  const key = `${req.params.familia}|${req.params.nivel}`;
  const profile = db.profiles[key];
  if (!profile) return res.status(404).json({ error: 'Perfil no encontrado' });
  res.json(profile);
});

// ============================================================
// EVALUATIONS (Recruiter Portal)
// ============================================================
app.post('/api/evaluations', (req, res) => {
  const { candidateName, positionId, recruiterId } = req.body;
  const position = db.positions.find(p => p.id === positionId);
  if (!position) return res.status(404).json({ error: 'Puesto no encontrado' });
  
  const profileKey = `${position.familia}|${position.nivel}`;
  const profile = db.profiles[profileKey];
  if (!profile) return res.status(404).json({ error: 'Perfil de competencias no encontrado' });
  
  const token = `NVP-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
  const evaluation = {
    id: uuidv4(),
    token,
    candidateName,
    positionId,
    puesto: position.puesto,
    familia: position.familia,
    nivel: position.nivel,
    planta: position.planta,
    profile: profile,
    recruiterId,
    status: 'pendiente',
    createdAt: new Date().toISOString(),
    completedAt: null,
    result: null,
    responses: { mfc: [], sjt: [], iat: [], likert: [] },
    currentBlock: 0, // 0=not started, 1=mfc, 2=sjt, 3=iat, 4=likert, 5=done
    startedAt: null,
  };
  
  db.evaluations.push(evaluation);
  saveDB(db);
  res.json({ id: evaluation.id, token });
});

app.get('/api/evaluations', (req, res) => {
  const { recruiterId, planta } = req.query;
  let evals = db.evaluations;
  if (recruiterId) evals = evals.filter(e => e.recruiterId === recruiterId);
  if (planta && planta !== 'Todas') evals = evals.filter(e => e.planta === planta);
  
  // Don't send full responses to list endpoint
  const summary = evals.map(e => ({
    id: e.id, token: e.token, candidateName: e.candidateName,
    puesto: e.puesto, familia: e.familia, nivel: e.nivel, planta: e.planta,
    status: e.status, createdAt: e.createdAt, completedAt: e.completedAt,
    result: e.result ? { fitScore: e.result.fitScore, icc: e.result.icc, band: e.result.band } : null,
  }));
  res.json(summary);
});

app.get('/api/evaluations/:id', (req, res) => {
  const ev = db.evaluations.find(e => e.id === req.params.id);
  if (!ev) return res.status(404).json({ error: 'Evaluación no encontrada' });
  res.json(ev);
});

// ============================================================
// CANDIDATE PORTAL
// ============================================================
app.post('/api/candidate/auth', (req, res) => {
  const { token } = req.body;
  const ev = db.evaluations.find(e => e.token === token);
  if (!ev) return res.status(404).json({ error: 'Token no válido' });
  if (ev.status === 'completado') return res.status(400).json({ error: 'Esta evaluación ya fue completada' });
  
  // Check expiry (72 hours)
  const created = new Date(ev.createdAt);
  const now = new Date();
  if ((now - created) > 72 * 60 * 60 * 1000) return res.status(400).json({ error: 'Token expirado' });
  
  if (ev.status === 'pendiente') {
    ev.status = 'en_curso';
    ev.startedAt = new Date().toISOString();
    saveDB(db);
  }
  
  res.json({
    evalId: ev.id,
    candidateName: ev.candidateName,
    puesto: ev.puesto,
    currentBlock: ev.currentBlock,
    profile: ev.profile,
  });
});

// Get test items for current block
app.get('/api/candidate/:evalId/items/:block', (req, res) => {
  const ev = db.evaluations.find(e => e.id === req.params.evalId);
  if (!ev) return res.status(404).json({ error: 'Evaluación no encontrada' });
  
  const block = parseInt(req.params.block);
  switch (block) {
    case 1: res.json({ type: 'mfc', items: db.mfc }); break;
    case 2: 
      // Send SJT without ideal rankings
      const sjtClean = db.sjt.map(s => ({ id: s.id, scenario: s.scenario, opts: s.opts, comps: s.comps }));
      res.json({ type: 'sjt', items: sjtClean }); 
      break;
    case 3: res.json({ type: 'iat', items: db.iat }); break;
    case 4: 
      // Shuffle likert items
      const shuffled = [...db.likert].sort(() => Math.random() - 0.5);
      res.json({ type: 'likert', items: shuffled }); 
      break;
    default: res.status(400).json({ error: 'Bloque inválido' });
  }
});

// Submit block responses
app.post('/api/candidate/:evalId/submit/:block', (req, res) => {
  const ev = db.evaluations.find(e => e.id === req.params.evalId);
  if (!ev) return res.status(404).json({ error: 'Evaluación no encontrada' });
  
  const block = parseInt(req.params.block);
  const { responses } = req.body;
  
  switch (block) {
    case 1: ev.responses.mfc = responses; ev.currentBlock = 2; break;
    case 2: ev.responses.sjt = responses; ev.currentBlock = 3; break;
    case 3: ev.responses.iat = responses; ev.currentBlock = 4; break;
    case 4: 
      ev.responses.likert = responses; 
      ev.currentBlock = 5;
      ev.status = 'completado';
      ev.completedAt = new Date().toISOString();
      
      // Calculate scores
      try {
        const mfcScores = scoreMFC(ev.responses.mfc, ev.profile);
        const sjtScores = scoreSJT(ev.responses.sjt, db.sjt);
        const iatScores = scoreIAT(ev.responses.iat);
        const likertResult = scoreLikert(ev.responses.likert);
        const result = computeFitScore(mfcScores, sjtScores, iatScores, likertResult, ev.profile, db.scoring);
        
        // Add timing info
        const duration = ev.startedAt ? Math.round((new Date(ev.completedAt) - new Date(ev.startedAt)) / 60000) : 0;
        result.duration = duration;
        result.alerts = [];
        if (likertResult.ds >= db.scoring.thresholds.ds_alert) result.alerts.push({ type: 'DS Alta', msg: `Score DS: ${likertResult.ds}/5 — Posible imagen idealizada` });
        if (likertResult.ici < db.scoring.thresholds.ici_alert) result.alerts.push({ type: 'ICI Baja', msg: `ICI: ${likertResult.ici} — Posible respuesta inconsistente` });
        if (result.icc < db.scoring.thresholds.icc_invalid * 100) result.alerts.push({ type: 'ICC Inválido', msg: `ICC: ${result.icc}% — Evaluación no confiable` });
        
        ev.result = result;
      } catch (err) {
        console.error('Scoring error:', err);
        ev.result = { error: 'Error en cálculo de scoring', details: err.message };
      }
      break;
  }
  
  saveDB(db);
  res.json({ currentBlock: ev.currentBlock, status: ev.status });
});

// ============================================================
// HR DASHBOARD
// ============================================================
app.get('/api/dashboard/stats', (req, res) => {
  const completed = db.evaluations.filter(e => e.status === 'completado');
  const inProgress = db.evaluations.filter(e => e.status === 'en_curso');
  const pending = db.evaluations.filter(e => e.status === 'pendiente');
  
  const avgScore = completed.length > 0
    ? Math.round(completed.filter(e => e.result && e.result.fitScore).reduce((a, e) => a + e.result.fitScore, 0) / completed.filter(e => e.result && e.result.fitScore).length)
    : 0;
  
  const completionRate = db.evaluations.length > 0
    ? Math.round((completed.length / db.evaluations.length) * 100)
    : 0;
  
  const alerts = completed.filter(e => e.result && e.result.alerts && e.result.alerts.length > 0);
  
  // Stats by plant
  const byPlant = {};
  db.evaluations.forEach(e => {
    if (!byPlant[e.planta]) byPlant[e.planta] = { total: 0, completed: 0, avgScore: 0, scores: [] };
    byPlant[e.planta].total++;
    if (e.status === 'completado' && e.result && e.result.fitScore) {
      byPlant[e.planta].completed++;
      byPlant[e.planta].scores.push(e.result.fitScore);
    }
  });
  Object.values(byPlant).forEach(p => {
    p.avgScore = p.scores.length > 0 ? Math.round(p.scores.reduce((a,b)=>a+b,0) / p.scores.length) : 0;
  });
  
  res.json({
    total: db.evaluations.length,
    completed: completed.length,
    inProgress: inProgress.length,
    pending: pending.length,
    avgScore,
    completionRate,
    alertCount: alerts.length,
    byPlant,
    recentAlerts: alerts.slice(-5).map(e => ({
      candidate: e.candidateName, puesto: e.puesto, alerts: e.result.alerts
    })),
  });
});

// ============================================================
// INTERVIEW GUIDE
// ============================================================
const interviewQuestions = {
  'C01': ['Cuéntame de una vez que un compañero o supervisor te hizo un comentario que te molestó mucho. ¿Qué sentiste y qué hiciste?', '¿Cómo reaccionas normalmente cuando algo te frustra en el trabajo?'],
  'C03': ['¿Cómo te organizas para cumplir tus responsabilidades cuando nadie te está supervisando?', 'Dame un ejemplo de un día donde tuviste que ser muy disciplinado para completar tu trabajo.'],
  'C06': ['Cuéntame de una situación donde tuviste que trabajar bajo mucha presión. ¿Cómo la manejaste?', '¿Alguna vez te tocó un turno donde todo salió mal al mismo tiempo? ¿Cómo lo manejaste?'],
  'C10': ['Dame un ejemplo de un proyecto o tarea donde el trabajo en equipo fue clave para el resultado.', '¿Cómo manejas la situación cuando un compañero de equipo no está haciendo su parte?'],
  'C16': ['Cuéntame de un problema técnico complejo que hayas resuelto. ¿Cómo identificaste la causa?', '¿Qué haces cuando te enfrentas a un problema que nunca habías visto antes?'],
  'C19': ['Dame un ejemplo donde tu experiencia te ayudó a tomar una decisión rápida y acertada.', '¿Cómo decides entre dos opciones cuando no hay una respuesta claramente correcta?'],
  'C21': ['¿Alguna vez detectaste un error que otros habían pasado por alto? ¿Qué hiciste?', '¿Cómo te aseguras de que tu trabajo no tenga errores antes de entregarlo?'],
  'C22': ['¿Alguna vez te propusiste superar una meta o récord en tu trabajo? ¿Qué hiciste para lograrlo?', 'Cuando terminas tus tareas antes de tiempo, ¿qué haces normalmente?'],
  'C28': ['¿Cómo reaccionas cuando te dan una instrucción con la que no estás de acuerdo?', 'Dame un ejemplo donde seguir un procedimiento al pie de la letra fue importante.'],
  'C38': ['¿Alguna vez sentiste la tentación de saltarte un procedimiento para ir más rápido? ¿Qué hiciste?', '¿Cómo actúas cuando ves que un compañero no está siguiendo las reglas de seguridad?'],
};

app.get('/api/interview-guide/:evalId', (req, res) => {
  const ev = db.evaluations.find(e => e.id === req.params.evalId);
  if (!ev || !ev.result) return res.status(404).json({ error: 'Reporte no disponible' });
  
  const guide = ev.result.weaknesses.map(w => ({
    competency: w.name,
    score: w.final,
    gap: w.gap,
    questions: interviewQuestions[w.id] || ['Pregunta no disponible para esta competencia.'],
  }));
  
  res.json(guide);
});

// ============================================================
// SERVE FRONTEND
// ============================================================
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================================
// START
// ============================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n✅ Novaprint Psicometría — Servidor activo`);
  console.log(`   http://localhost:${PORT}`);
  console.log(`\n   Usuarios configurados:`);
  db.users.forEach(u => console.log(`   • ${u.username} (${u.role}) — ${u.password}`));
  console.log(`\n   ${db.positions.length} puestos cargados`);
  console.log(`   ${db.mfc.length} triadas MFC | ${db.sjt.length} escenarios SJT | ${db.iat.length} bloques IAT | ${db.likert.length} Likert`);
  console.log(`\n   Listo para el piloto NOVA CDMX 🚀\n`);
});
