/**
 * Tremor Classification Service
 * Implements rule-based classification logic for tremor types
 * 
 * Classification Rules:
 * - Physiological Tremor: 8–12 Hz
 * - Parkinsonian Tremor: 4–6 Hz (dominant in rest phase)
 * - Essential/Other Tremor: 5–8 Hz (dominant in posture/action phases)
 */

/**
 * Classify tremor type based on frequency and phase dominance
 * @param {Array} sessions - Array of TremorSession objects
 * @returns {Object} Classification result with type and confidence
 */
export function classifyTremor(sessions) {
  if (!sessions || sessions.length === 0) {
    return {
      type: 'Unknown',
      confidence: 'Low',
      reasoning: 'No session data available'
    };
  }

  // Calculate aggregate metrics
  const metrics = calculateAggregateMetrics(sessions);
  
  // Frequency-based classification
  const freqClassification = classifyByFrequency(metrics.avgFrequency);
  
  // Phase dominance analysis
  const phaseDominance = analyzePhaseDominance(sessions);
  
  // Combine classifications
  const result = combineClassifications(freqClassification, phaseDominance, metrics);
  
  return result;
}

/**
 * Calculate aggregate metrics across all sessions
 */
function calculateAggregateMetrics(sessions) {
  const frequencies = sessions.map(s => s.dominant_frequency_hz);
  const amplitudes = sessions.map(s => s.peak_amplitude);
  const psds = sessions.map(s => s.power_spectral_density);
  
  return {
    avgFrequency: frequencies.reduce((a, b) => a + b, 0) / frequencies.length,
    minFrequency: Math.min(...frequencies),
    maxFrequency: Math.max(...frequencies),
    avgAmplitude: amplitudes.reduce((a, b) => a + b, 0) / amplitudes.length,
    avgPSD: psds.reduce((a, b) => a + b, 0) / psds.length,
    totalSessions: sessions.length,
    uniqueDays: new Set(sessions.map(s => s.session_day)).size
  };
}

/**
 * Classify tremor by dominant frequency range
 */
function classifyByFrequency(frequency) {
  if (frequency >= 8 && frequency <= 12) {
    return {
      type: 'Physiological Tremor',
      confidence: 'High',
      frequencyMatch: true
    };
  } else if (frequency >= 4 && frequency <= 6) {
    return {
      type: 'Parkinsonian Tremor',
      confidence: 'Medium', // Will be adjusted by phase analysis
      frequencyMatch: true
    };
  } else if (frequency >= 5 && frequency <= 8) {
    return {
      type: 'Essential/Other Tremor',
      confidence: 'Medium', // Will be adjusted by phase analysis
      frequencyMatch: true
    };
  } else {
    return {
      type: 'Atypical Tremor',
      confidence: 'Low',
      frequencyMatch: false
    };
  }
}

/**
 * Analyze phase dominance patterns
 */
function analyzePhaseDominance(sessions) {
  const phaseGroups = {
    rest: sessions.filter(s => s.phase === 'rest'),
    postural: sessions.filter(s => s.phase === 'postural'),
    action: sessions.filter(s => s.phase === 'action')
  };
  
  // Calculate average frequency per phase
  const phaseFreqs = {};
  for (const [phase, phaseSessions] of Object.entries(phaseGroups)) {
    if (phaseSessions.length > 0) {
      phaseFreqs[phase] = phaseSessions.reduce((sum, s) => sum + s.dominant_frequency_hz, 0) / phaseSessions.length;
    }
  }
  
  // Determine dominant phase (highest average amplitude)
  const phaseAmps = {};
  for (const [phase, phaseSessions] of Object.entries(phaseGroups)) {
    if (phaseSessions.length > 0) {
      phaseAmps[phase] = phaseSessions.reduce((sum, s) => sum + s.peak_amplitude, 0) / phaseSessions.length;
    }
  }
  
  const dominantPhase = Object.entries(phaseAmps).reduce((a, b) => 
    phaseAmps[a[0]] > phaseAmps[b[0]] ? a : b
  )?.[0];
  
  return {
    phaseFrequencies: phaseFreqs,
    dominantPhase,
    phaseAmplitudes: phaseAmps
  };
}

/**
 * Combine frequency and phase analysis for final classification
 */
function combineClassifications(freqClass, phaseAnalysis, metrics) {
  let finalType = freqClass.type;
  let confidence = freqClass.confidence;
  const reasoning = [];
  
  // Validate Parkinsonian tremor (should dominate in rest)
  if (freqClass.type === 'Parkinsonian Tremor') {
    if (phaseAnalysis.dominantPhase === 'rest') {
      confidence = 'High';
      reasoning.push('Frequency (4-6 Hz) matches Parkinsonian tremor with rest phase dominance');
    } else {
      confidence = 'Medium';
      reasoning.push('Frequency matches but rest phase dominance not clearly observed');
    }
  }
  
  // Validate Essential/Other tremor (should dominate in postural/action)
  if (freqClass.type === 'Essential/Other Tremor') {
    if (phaseAnalysis.dominantPhase === 'postural' || phaseAnalysis.dominantPhase === 'action') {
      confidence = 'High';
      reasoning.push('Frequency (5-8 Hz) matches Essential tremor with postural/action dominance');
    } else {
      confidence = 'Medium';
      reasoning.push('Frequency matches but postural/action dominance not clearly observed');
    }
  }
  
  // Physiological tremor validation
  if (freqClass.type === 'Physiological Tremor') {
    reasoning.push('Frequency (8-12 Hz) indicates normal physiological tremor');
  }
  
  // Add metrics to reasoning
  reasoning.push(`Average frequency: ${metrics.avgFrequency.toFixed(2)} Hz`);
  reasoning.push(`Sessions analyzed: ${metrics.totalSessions} across ${metrics.uniqueDays} day(s)`);
  
  return {
    type: finalType,
    confidence,
    reasoning: reasoning.join('; '),
    metrics: {
      averageFrequency: metrics.avgFrequency,
      averageAmplitude: metrics.avgAmplitude,
      averagePSD: metrics.avgPSD,
      dominantPhase: phaseAnalysis.dominantPhase,
      phaseFrequencies: phaseAnalysis.phaseFrequencies
    }
  };
}

/**
 * Calculate confidence score based on questionnaire alignment
 * @param {Object} classification - Base classification result
 * @param {Object} questionnaireScores - Questionnaire response scores
 * @returns {Object} Updated classification with questionnaire-adjusted confidence
 */
export function adjustConfidenceWithQuestionnaire(classification, questionnaireScores) {
  let adjustedConfidence = classification.confidence;
  const alignment = [];
  
  // Check alignment with Parkinsonian indicators
  if (classification.type === 'Parkinsonian Tremor') {
    const parkinsonianIndicators = [
      questionnaireScores.slownessOfMovement,
      questionnaireScores.muscleStiffness,
      questionnaireScores.balanceIssues,
      questionnaireScores.lossOfSmell,
      questionnaireScores.sleepDisorder
    ];
    
    const positiveIndicators = parkinsonianIndicators.filter(score => score > 2).length;
    
    if (positiveIndicators >= 3) {
      adjustedConfidence = 'High';
      alignment.push('Questionnaire shows strong Parkinsonian symptom alignment');
    } else if (positiveIndicators >= 1) {
      if (adjustedConfidence === 'Low') adjustedConfidence = 'Medium';
      alignment.push('Questionnaire shows some Parkinsonian symptom alignment');
    } else {
      if (adjustedConfidence === 'High') adjustedConfidence = 'Medium';
      alignment.push('Questionnaire shows limited Parkinsonian symptom alignment');
    }
  }
  
  // Check alignment with Essential tremor indicators
  if (classification.type === 'Essential/Other Tremor') {
    const essentialIndicators = [
      questionnaireScores.handwritingDifficulty,
      questionnaireScores.anxietyDepression
    ];
    
    const positiveIndicators = essentialIndicators.filter(score => score > 2).length;
    
    if (positiveIndicators >= 1) {
      if (adjustedConfidence === 'Low') adjustedConfidence = 'Medium';
      alignment.push('Questionnaire shows Essential tremor symptom alignment');
    }
  }
  
  return {
    ...classification,
    confidence: adjustedConfidence,
    questionnaireAlignment: alignment.join('; ') || 'No significant questionnaire alignment',
    reasoning: `${classification.reasoning}; ${alignment.join('; ')}`
  };
}
