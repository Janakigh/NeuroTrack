/**
 * Tremor Session Data Model
 * Represents a single tremor measurement session from ESP32
 */
export class TremorSession {
  constructor(data) {
    this.session_id = data.session_id;
    this.timestamp = data.timestamp || new Date().toISOString();
    this.phase = data.phase; // 'rest' | 'postural' | 'action'
    this.dominant_frequency_hz = data.dominant_frequency_hz;
    this.peak_amplitude = data.peak_amplitude;
    this.power_spectral_density = data.power_spectral_density;
    this.session_day = data.session_day;
    this.sampling_duration_sec = data.sampling_duration_sec || 30;
  }

  validate() {
    const errors = [];
    
    if (!this.session_id) errors.push('session_id is required');
    if (!['rest', 'postural', 'action'].includes(this.phase)) {
      errors.push('phase must be one of: rest, postural, action');
    }
    if (typeof this.dominant_frequency_hz !== 'number' || this.dominant_frequency_hz <= 0) {
      errors.push('dominant_frequency_hz must be a positive number');
    }
    if (typeof this.peak_amplitude !== 'number' || this.peak_amplitude < 0) {
      errors.push('peak_amplitude must be a non-negative number');
    }
    if (typeof this.power_spectral_density !== 'number' || this.power_spectral_density < 0) {
      errors.push('power_spectral_density must be a non-negative number');
    }
    if (typeof this.session_day !== 'number' || this.session_day < 1) {
      errors.push('session_day must be a positive integer');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  toJSON() {
    return {
      session_id: this.session_id,
      timestamp: this.timestamp,
      phase: this.phase,
      dominant_frequency_hz: this.dominant_frequency_hz,
      peak_amplitude: this.peak_amplitude,
      power_spectral_density: this.power_spectral_density,
      session_day: this.session_day,
      sampling_duration_sec: this.sampling_duration_sec
    };
  }
}
