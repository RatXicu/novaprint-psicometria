// Scoring Engine — implements Phase 5 algorithms

function scoreMFC(responses, profile) {
  // responses: array of { triada_id, most, neutral, least } (keys a/b/c)
  const compScores = {};
  const compCounts = {};
  
  responses.forEach(r => {
    const vals = { [r.most]: 2, [r.neutral]: 1, [r.least]: 0 };
    Object.entries(vals).forEach(([key, pts]) => {
      if (r.comps && r.comps[key]) {
        const cid = r.comps[key];
        compScores[cid] = (compScores[cid] || 0) + pts;
        compCounts[cid] = (compCounts[cid] || 0) + 1;
      }
    });
  });
  
  const result = {};
  const globalMean = Object.keys(compScores).length > 0
    ? Object.values(compScores).reduce((a,b)=>a+b,0) / Object.keys(compScores).length / 2 * 100
    : 50;
  
  Object.entries(compScores).forEach(([cid, pts]) => {
    const maxPts = compCounts[cid] * 2;
    const raw = (pts / maxPts) * 100;
    // Ipsative correction: 70% raw + 30% global mean
    result[cid] = Math.round(raw * 0.7 + globalMean * 0.3);
  });
  
  return result;
}

function scoreSJT(responses, sjtItems) {
  // responses: array of { sjt_id, ranking: [0,1,2,3] } (candidate's ordering)
  const compScores = {};
  const compCounts = {};
  
  responses.forEach(r => {
    const item = sjtItems.find(s => s.id === r.sjt_id);
    if (!item) return;
    
    // Spearman correlation
    const n = 4;
    let sumD2 = 0;
    for (let i = 0; i < n; i++) {
      const d = r.ranking[i] - item.ideal[i];
      sumD2 += d * d;
    }
    const rho = 1 - (6 * sumD2) / (n * (n * n - 1));
    const score = Math.round(((rho + 1) / 2) * 100);
    
    // Distribute to competencies
    const comps = item.comps.split(',').map(c => c.trim());
    comps.forEach(cid => {
      compScores[cid] = (compScores[cid] || 0) + score;
      compCounts[cid] = (compCounts[cid] || 0) + 1;
    });
  });
  
  const result = {};
  Object.entries(compScores).forEach(([cid, total]) => {
    result[cid] = Math.round(total / compCounts[cid]);
  });
  
  return result;
}

function scoreIAT(responses) {
  // responses: array of { block_id, comp, trials: [{word, rt, correct}] }
  const result = {};
  
  responses.forEach(block => {
    const valid = block.trials.filter(t => t.rt >= 300 && t.rt <= 1500);
    if (valid.length < 4) { result[block.comp] = 50; return; }
    
    const correct = valid.filter(t => t.correct);
    const incorrect = valid.filter(t => !t.correct);
    
    if (correct.length === 0 || incorrect.length === 0) { result[block.comp] = 50; return; }
    
    const meanCorrect = correct.reduce((a,t) => a + t.rt, 0) / correct.length;
    const meanIncorrect = incorrect.reduce((a,t) => a + t.rt, 0) / incorrect.length;
    
    // Pooled SD
    const allRTs = valid.map(t => t.rt);
    const mean = allRTs.reduce((a,b) => a+b, 0) / allRTs.length;
    const sd = Math.sqrt(allRTs.reduce((a,rt) => a + (rt-mean)*(rt-mean), 0) / allRTs.length);
    
    if (sd === 0) { result[block.comp] = 50; return; }
    
    const dScore = (meanIncorrect - meanCorrect) / sd;
    result[block.comp] = Math.min(100, Math.max(0, Math.round((dScore / 1.0) * 100)));
  });
  
  return result;
}

function scoreLikert(responses) {
  // responses: array of { item_id, comp, type, value (1-5), pair? }
  const compScores = {};
  const compCounts = {};
  const dsScores = [];
  const pairMap = {}; // for ICI calculation
  
  responses.forEach(r => {
    if (r.type === 'ds') {
      dsScores.push(r.value);
    } else if (r.type === 'sustantivo') {
      compScores[r.comp] = (compScores[r.comp] || 0) + r.value;
      compCounts[r.comp] = (compCounts[r.comp] || 0) + 1;
      pairMap[r.item_id] = r.value;
    } else if (r.type === 'duplicado') {
      pairMap[r.item_id] = r.value;
    }
  });
  
  // Scores per competency (0-100)
  const result = {};
  Object.entries(compScores).forEach(([cid, total]) => {
    const avg = total / compCounts[cid];
    result[cid] = Math.round(((avg - 1) / 4) * 100);
  });
  
  // DS index
  const dsAvg = dsScores.length > 0 ? dsScores.reduce((a,b)=>a+b,0) / dsScores.length : 0;
  
  // ICI (consistency index)
  const pairs = [
    ['LIK-01', 'LIK-21'], ['LIK-03', 'LIK-22'], ['LIK-04', 'LIK-23'],
    ['LIK-08', 'LIK-24'], ['LIK-12', 'LIK-25']
  ];
  let iciSum = 0, iciCount = 0;
  pairs.forEach(([a, b]) => {
    if (pairMap[a] !== undefined && pairMap[b] !== undefined) {
      iciSum += Math.abs(pairMap[a] - pairMap[b]);
      iciCount++;
    }
  });
  const ici = iciCount > 0 ? Math.round((1 - (iciSum / iciCount) / 4) * 100) / 100 : 1;
  
  return { scores: result, ds: Math.round(dsAvg * 10) / 10, ici };
}

function computeFitScore(mfcScores, sjtScores, iatScores, likertResult, profile, scoringConfig) {
  const w = { ...scoringConfig.weights };
  const th = scoringConfig.thresholds;
  
  // Adjust weights based on validity
  if (likertResult.ds >= th.ds_alert) {
    w.sjt += w.likert * 0.5;
    w.likert *= 0.5;
  }
  if (likertResult.ici < th.ici_alert && likertResult.ds >= th.ds_alert) {
    w.mfc += w.likert;
    w.likert = 0;
  }
  
  // Calculate per-competency composite score
  const compResults = [];
  let fitNum = 0, fitDen = 0;
  
  profile.forEach(comp => {
    const cid = comp.id;
    const sources = {};
    if (mfcScores[cid] !== undefined) sources.mfc = mfcScores[cid];
    if (sjtScores[cid] !== undefined) sources.sjt = sjtScores[cid];
    if (iatScores[cid] !== undefined) sources.iat = iatScores[cid];
    if (likertResult.scores[cid] !== undefined) sources.likert = likertResult.scores[cid];
    
    // Redistribute weights among available sources
    let totalW = 0;
    const activeW = {};
    if (sources.mfc !== undefined) { activeW.mfc = w.mfc; totalW += w.mfc; }
    if (sources.sjt !== undefined) { activeW.sjt = w.sjt; totalW += w.sjt; }
    if (sources.iat !== undefined) { activeW.iat = w.iat; totalW += w.iat; }
    if (sources.likert !== undefined) { activeW.likert = w.likert; totalW += w.likert; }
    
    let compScore = 50; // default
    if (totalW > 0) {
      compScore = 0;
      Object.entries(activeW).forEach(([block, bw]) => {
        compScore += (bw / totalW) * sources[block];
      });
    }
    compScore = Math.round(compScore);
    
    const ideal = comp.weight * 20; // weight 5 → ideal 100, weight 4 → ideal 80
    const gap = compScore - ideal;
    
    compResults.push({
      ...comp, 
      scores: sources, 
      final: compScore, 
      ideal, 
      gap,
    });
    
    fitNum += compScore * comp.weight;
    fitDen += comp.weight;
  });
  
  const fitScore = Math.round(fitNum / fitDen);
  
  // ICC
  const dsNorm = (likertResult.ds - 1) / 4;
  const iatValidRatio = Object.keys(iatScores).length > 0 ? 0.85 : 0.5;
  const icc = Math.round((0.40 * likertResult.ici + 0.30 * (1 - dsNorm) + 0.15 * iatValidRatio + 0.15 * 0.9) * 100);
  
  // Determine band
  let band = { label: 'Fit Bajo', action: 'No avanzar', color: 'red' };
  for (const b of scoringConfig.bands) {
    if (fitScore >= b.min && fitScore <= b.max) { band = b; break; }
  }
  
  // Top 3 strengths and weaknesses
  const sorted = [...compResults].sort((a, b) => b.gap - a.gap);
  const strengths = sorted.slice(0, 3);
  const weaknesses = sorted.slice(-3).reverse();
  
  return {
    fitScore, icc, band,
    ds: likertResult.ds, ici: likertResult.ici,
    competencies: compResults,
    strengths, weaknesses,
    weights: w,
  };
}

module.exports = { scoreMFC, scoreSJT, scoreIAT, scoreLikert, computeFitScore };
