/**
 * PDF Report Generator
 * Creates clinical-style PDF reports with embedded graphs
 */

import PDFDocument from 'pdfkit';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';

/**
 * Generate PDF report with all sections and graphs
 */
export async function generatePDFReport({ sessionId, sessions, questionnaire, classification }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      
      // Header
      doc.fontSize(20).text('Tremor Screening Report', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text(`Session ID: ${sessionId}`, { align: 'center' });
      doc.text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });
      doc.moveDown(2);
      
      // Patient Overview
      doc.fontSize(16).text('1. Patient Overview', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11);
      
      if (questionnaire) {
        doc.text(`Age: ${questionnaire.age} years`);
        doc.text(`Symptom Duration: ${questionnaire.symptomDuration} months`);
        doc.text(`Medication: ${questionnaire.medication ? 'Yes' : 'No'}`);
      } else {
        doc.text('Questionnaire data not available');
      }
      
      doc.moveDown();
      
      // Data Acquisition Summary
      doc.fontSize(16).text('2. Data Acquisition Summary', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11);
      doc.text(`Total Sessions: ${sessions.length}`);
      doc.text(`Days Monitored: ${new Set(sessions.map(s => s.session_day)).size}`);
      doc.text(`Date Range: ${new Date(sessions[0].timestamp).toLocaleDateString()} - ${new Date(sessions[sessions.length - 1].timestamp).toLocaleDateString()}`);
      
      // Phase breakdown
      const phaseCounts = {
        rest: sessions.filter(s => s.phase === 'rest').length,
        postural: sessions.filter(s => s.phase === 'postural').length,
        action: sessions.filter(s => s.phase === 'action').length
      };
      doc.moveDown(0.5);
      doc.text(`Rest Phase Sessions: ${phaseCounts.rest}`);
      doc.text(`Postural Phase Sessions: ${phaseCounts.postural}`);
      doc.text(`Action Phase Sessions: ${phaseCounts.action}`);
      
      doc.moveDown();
      
      // Sensor-Based Analysis
      doc.fontSize(16).text('3. Sensor-Based Analysis', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11);
      doc.text(`Classification: ${classification.type}`, { bold: true });
      doc.text(`Confidence: ${classification.confidence}`);
      doc.moveDown(0.5);
      doc.text('Reasoning:');
      doc.text(classification.reasoning, { indent: 20 });
      
      if (classification.metrics) {
        doc.moveDown(0.5);
        doc.text('Key Metrics:');
        doc.text(`Average Frequency: ${classification.metrics.averageFrequency.toFixed(2)} Hz`, { indent: 20 });
        doc.text(`Average Amplitude: ${classification.metrics.averageAmplitude.toFixed(4)}`, { indent: 20 });
        doc.text(`Dominant Phase: ${classification.metrics.dominantPhase}`, { indent: 20 });
      }
      
      doc.moveDown();
      
      // Questionnaire Results
      if (questionnaire) {
        doc.fontSize(16).text('4. Questionnaire Results', { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11);
        
        doc.text('Non-Motor Symptoms:', { bold: true });
        doc.text(`Loss of Smell: ${questionnaire.lossOfSmell}`, { indent: 20 });
        doc.text(`Sleep Disorder (RBD): ${questionnaire.sleepDisorder}`, { indent: 20 });
        doc.text(`Constipation: ${questionnaire.constipation}`, { indent: 20 });
        doc.text(`Anxiety/Depression: ${questionnaire.anxietyDepression}`, { indent: 20 });
        
        doc.moveDown(0.5);
        doc.text('Motor Symptoms:', { bold: true });
        doc.text(`Slowness of Movement: ${questionnaire.slownessOfMovement}`, { indent: 20 });
        doc.text(`Muscle Stiffness: ${questionnaire.muscleStiffness}`, { indent: 20 });
        doc.text(`Balance Issues: ${questionnaire.balanceIssues}`, { indent: 20 });
        doc.text(`Handwriting Difficulty: ${questionnaire.handwritingDifficulty}`, { indent: 20 });
        
        doc.moveDown();
      }
      
      // Integrated Screening Conclusion
      doc.fontSize(16).text('5. Integrated Screening Conclusion', { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11);
      doc.text(`Final Classification: ${classification.type}`, { bold: true });
      doc.text(`Confidence Level: ${classification.confidence}`, { bold: true });
      
      if (classification.questionnaireAlignment) {
        doc.moveDown(0.5);
        doc.text('Questionnaire Alignment:');
        doc.text(classification.questionnaireAlignment, { indent: 20 });
      }
      
      doc.moveDown();
      
      // Generate and embed graphs
      generateGraphs(doc, sessions, classification).then(() => {
        // Medical Disclaimer
        doc.addPage();
        doc.fontSize(16).text('Medical Disclaimer', { align: 'center', underline: true });
        doc.moveDown(2);
        doc.fontSize(10);
        doc.text('This report is generated by a screening tool and is NOT a diagnostic system.', { align: 'center' });
        doc.moveDown();
        doc.text('Results should be interpreted by qualified healthcare professionals.', { align: 'center' });
        doc.moveDown();
        doc.text('This tool is intended for screening purposes only and does not replace clinical evaluation.', { align: 'center' });
        
        doc.end();
      }).catch(reject);
      
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * Generate and embed graphs in PDF
 */
async function generateGraphs(doc, sessions, classification) {
  const width = 500;
  const height = 300;
  const chartJSNodeCanvas = new ChartJSNodeCanvas({ width, height });
  
  // Graph 1: Frequency Trend Over Days
  const frequencyData = sessions.map(s => ({
    x: s.session_day,
    y: s.dominant_frequency_hz
  }));
  
  const frequencyChartConfig = {
    type: 'line',
    data: {
      datasets: [{
        label: 'Dominant Frequency (Hz)',
        data: frequencyData,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1
      }]
    },
    options: {
      scales: {
        x: { title: { display: true, text: 'Session Day' } },
        y: { title: { display: true, text: 'Frequency (Hz)' } }
      },
      plugins: {
        title: { display: true, text: 'Dominant Frequency Trend Over Days' }
      }
    }
  };
  
  try {
    doc.addPage();
    doc.fontSize(14).text('Frequency Trend Over Days', { align: 'center' });
    doc.moveDown();
    const frequencyImage = await chartJSNodeCanvas.renderToBuffer(frequencyChartConfig);
    doc.image(frequencyImage, 50, doc.y, { width: width * 0.9, height: height * 0.9 });
    doc.moveDown(2);
  } catch (error) {
    console.error('Error generating frequency chart:', error);
  }
  
  // Graph 2: Amplitude Comparison Across Phases
  const phaseAmplitudes = {
    rest: sessions.filter(s => s.phase === 'rest').map(s => s.peak_amplitude),
    postural: sessions.filter(s => s.phase === 'postural').map(s => s.peak_amplitude),
    action: sessions.filter(s => s.phase === 'action').map(s => s.peak_amplitude)
  };
  
  const amplitudeChartConfig = {
    type: 'bar',
    data: {
      labels: ['Rest', 'Postural', 'Action'],
      datasets: [{
        label: 'Average Amplitude',
        data: [
          phaseAmplitudes.rest.length > 0 ? phaseAmplitudes.rest.reduce((a, b) => a + b, 0) / phaseAmplitudes.rest.length : 0,
          phaseAmplitudes.postural.length > 0 ? phaseAmplitudes.postural.reduce((a, b) => a + b, 0) / phaseAmplitudes.postural.length : 0,
          phaseAmplitudes.action.length > 0 ? phaseAmplitudes.action.reduce((a, b) => a + b, 0) / phaseAmplitudes.action.length : 0
        ],
        backgroundColor: ['rgba(255, 99, 132, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(255, 206, 86, 0.6)']
      }]
    },
    options: {
      scales: {
        y: { title: { display: true, text: 'Amplitude' }, beginAtZero: true }
      },
      plugins: {
        title: { display: true, text: 'Amplitude Comparison Across Phases' }
      }
    }
  };
  
  try {
    doc.addPage();
    doc.fontSize(14).text('Amplitude Comparison Across Phases', { align: 'center' });
    doc.moveDown();
    const amplitudeImage = await chartJSNodeCanvas.renderToBuffer(amplitudeChartConfig);
    doc.image(amplitudeImage, 50, doc.y, { width: width * 0.9, height: height * 0.9 });
  } catch (error) {
    console.error('Error generating amplitude chart:', error);
  }
}
