import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { tremorAPI } from '../services/api';
import './GuidedMeasurement.css';

// BLE Service and Characteristic UUIDs
const BLE_SERVICE_UUID = '12345678-1234-1234-1234-1234567890ab';
const CONTROL_CHARACTERISTIC_UUID = '12345678-1234-1234-1234-1234567890ac';
const DATA_CHARACTERISTIC_UUID = '12345678-1234-1234-1234-1234567890ad';

const PHASES = [
  { id: 'rest', label: 'Rest Phase', instructions: 'Please rest your hand comfortably on a surface.' },
  { id: 'postural', label: 'Postural Phase', instructions: 'Please hold your arm outstretched horizontally.' },
  { id: 'action', label: 'Action Phase', instructions: 'Please perform a finger-to-nose movement repeatedly.' }
];

function GuidedMeasurement() {
  const navigate = useNavigate();
  
  // Session state
  const [sessionId, setSessionId] = useState(null);
  const [sessionDay, setSessionDay] = useState(1);
  
  // BLE state
  const [device, setDevice] = useState(null);
  const [controlCharacteristic, setControlCharacteristic] = useState(null);
  const [dataCharacteristic, setDataCharacteristic] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('');
  
  // Measurement state
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [phaseStatus, setPhaseStatus] = useState('idle'); // idle, countdown, recording, completed, error
  const [countdown, setCountdown] = useState(5);
  const [recordingTime, setRecordingTime] = useState(30);
  const [completedPhases, setCompletedPhases] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState(null);
  
  // Update ref when phaseStatus changes
  useEffect(() => {
    phaseStatusRef.current = phaseStatus;
  }, [phaseStatus]);
  
  // Refs for timers and status
  const countdownTimerRef = useRef(null);
  const recordingTimerRef = useRef(null);
  const phaseTimeoutRef = useRef(null);
  const phaseStatusRef = useRef('idle');

  // Generate session ID on component mount
  useEffect(() => {
    generateSessionId();
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
      disconnectDevice();
    };
  }, []);

  const generateSessionId = () => {
    const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    setSessionId(uuid);
  };

  /**
   * Connect to ESP32 via Web Bluetooth API
   */
  const connectToDevice = async () => {
    try {
      setError(null);
      setConnectionStatus('Scanning for ESP32 device...');

      // Check if Web Bluetooth is available
      if (!navigator.bluetooth) {
        throw new Error('Web Bluetooth API is not supported in this browser. Please use Chrome, Edge, or Opera.');
      }

      // Request device with service UUID
      const bluetoothDevice = await navigator.bluetooth.requestDevice({
        filters: [{ services: [BLE_SERVICE_UUID] }],
        optionalServices: [BLE_SERVICE_UUID]
      });

      setDevice(bluetoothDevice);
      setConnectionStatus('Connecting to device...');

      // Handle device disconnection
      bluetoothDevice.addEventListener('gattserverdisconnected', () => {
        setIsConnected(false);
        setConnectionStatus('Device disconnected');
        setControlCharacteristic(null);
        setDataCharacteristic(null);
      });

      // Connect to GATT server
      const server = await bluetoothDevice.gatt.connect();
      setConnectionStatus('Discovering services...');

      // Get service
      const service = await server.getPrimaryService(BLE_SERVICE_UUID);
      setConnectionStatus('Discovering characteristics...');

      // Get control characteristic (write)
      const controlChar = await service.getCharacteristic(CONTROL_CHARACTERISTIC_UUID);
      setControlCharacteristic(controlChar);

      // Get data characteristic (notify)
      const dataChar = await service.getCharacteristic(DATA_CHARACTERISTIC_UUID);
      
      // Enable notifications
      await dataChar.startNotifications();
      
      // Listen for data
      dataChar.addEventListener('characteristicvaluechanged', onDeviceDataReceived);
      setDataCharacteristic(dataChar);

      setIsConnected(true);
      setConnectionStatus('Connected successfully');
      
      return true;
    } catch (err) {
      console.error('BLE connection error:', err);
      if (err.name === 'NotFoundError') {
        setError('ESP32 device not found. Please ensure the device is powered on and advertising.');
      } else if (err.name === 'SecurityError') {
        setError('Bluetooth permission denied. Please allow Bluetooth access.');
      } else if (err.name === 'NetworkError') {
        setError('Connection failed. Please try again.');
      } else {
        setError(err.message || 'Failed to connect to device');
      }
      setConnectionStatus('');
      setIsConnected(false);
      return false;
    }
  };

  /**
   * Disconnect from device
   */
  const disconnectDevice = async () => {
    try {
      if (dataCharacteristic) {
        await dataCharacteristic.stopNotifications();
      }
      if (device && device.gatt.connected) {
        await device.gatt.disconnect();
      }
      setIsConnected(false);
      setControlCharacteristic(null);
      setDataCharacteristic(null);
      setConnectionStatus('Disconnected');
    } catch (err) {
      console.error('Disconnect error:', err);
    }
  };

  /**
   * Send phase command to ESP32
   */
  const sendPhaseCommand = async (phase) => {
    if (!controlCharacteristic) {
      throw new Error('Not connected to device');
    }

    const command = {
      command: 'START',
      phase: phase,
      delay_sec: 5,
      duration_sec: 30
    };

    try {
      const encoder = new TextEncoder();
      const commandString = JSON.stringify(command);
      const commandBuffer = encoder.encode(commandString);
      
      await controlCharacteristic.writeValue(commandBuffer);
      console.log('Command sent:', command);
      return true;
    } catch (err) {
      console.error('Error sending command:', err);
      throw err;
    }
  };

  /**
   * Handle data received from ESP32
   */
  const onDeviceDataReceived = async (event) => {
    try {
      const value = event.target.value;
      const decoder = new TextDecoder();
      const dataString = decoder.decode(value);
      const data = JSON.parse(dataString);

      console.log('Data received from ESP32:', data);

      // Validate received data structure
      if (!data.phase || typeof data.dominant_frequency_hz !== 'number' || 
          typeof data.peak_amplitude !== 'number' || typeof data.power_spectral_density !== 'number') {
        throw new Error('Invalid data format received from device');
      }

      // Verify we're expecting data for this phase
      const expectedPhase = PHASES[currentPhaseIndex];
      if (data.phase !== expectedPhase.id) {
        console.warn(`Received data for phase ${data.phase}, but expected ${expectedPhase.id}`);
      }

      // Submit to backend
      await submitPhaseData(data);
      
      // Clear timeout if data received
      if (phaseTimeoutRef.current) {
        clearTimeout(phaseTimeoutRef.current);
        phaseTimeoutRef.current = null;
      }

      // Stop recording timer
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      // Mark phase as completed
      setCompletedPhases(prev => {
        if (!prev.includes(data.phase)) {
          return [...prev, data.phase];
        }
        return prev;
      });
      setPhaseStatus('completed');
      setStatusMessage(`${PHASES.find(p => p.id === data.phase)?.label || data.phase} data stored successfully`);
      
      // Auto-advance to next phase after short delay
      setTimeout(() => {
        const receivedPhaseIndex = PHASES.findIndex(p => p.id === data.phase);
        if (receivedPhaseIndex < PHASES.length - 1) {
          // Move to next phase
          setCurrentPhaseIndex(receivedPhaseIndex + 1);
          setPhaseStatus('idle');
          setCountdown(5);
          setRecordingTime(30);
          setStatusMessage('');
          setError(null);
        } else {
          // All phases completed
          handleAllPhasesComplete();
        }
      }, 2000);

    } catch (err) {
      console.error('Error processing device data:', err);
      setError('Failed to process device data: ' + err.message);
      setPhaseStatus('error');
    }
  };

  /**
   * Submit phase data to backend API
   */
  const submitPhaseData = async (phaseData) => {
    const payload = {
      session_id: sessionId,
      timestamp: new Date().toISOString(),
      phase: phaseData.phase,
      dominant_frequency_hz: phaseData.dominant_frequency_hz,
      peak_amplitude: phaseData.peak_amplitude,
      power_spectral_density: phaseData.power_spectral_density,
      session_day: sessionDay,
      sampling_duration_sec: 30
    };

    try {
      const response = await tremorAPI.submitTremorData(payload);
      console.log('Data submitted successfully:', response.data);
      return response.data;
    } catch (err) {
      console.error('Error submitting data:', err);
      throw new Error(err.response?.data?.error || 'Failed to submit data to server');
    }
  };

  /**
   * Start measurement for current phase
   */
  const startMeasurement = async () => {
    if (!isConnected) {
      setError('Please connect to device first');
      return;
    }

    const currentPhase = PHASES[currentPhaseIndex];
    
    try {
      setError(null);
      setPhaseStatus('countdown');
      setStatusMessage(`Starting ${currentPhase.label}...`);
      setCountdown(5);

      // Send command to ESP32
      await sendPhaseCommand(currentPhase.id);

      // Start countdown
      countdownTimerRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownTimerRef.current);
            startRecording();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (err) {
      console.error('Error starting measurement:', err);
      setError('Failed to start measurement: ' + err.message);
      setPhaseStatus('error');
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    }
  };

  /**
   * Start recording phase
   */
  const startRecording = () => {
    setPhaseStatus('recording');
    setStatusMessage('Recording in progress...');
    setRecordingTime(30);

    // Recording timer
    recordingTimerRef.current = setInterval(() => {
      setRecordingTime(prev => {
        if (prev <= 1) {
          clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
          // ESP32 should send data automatically, but set timeout as fallback
          phaseTimeoutRef.current = setTimeout(() => {
            if (phaseStatusRef.current === 'recording') {
              setError('No data received from device. Please try again.');
              setPhaseStatus('error');
              if (recordingTimerRef.current) {
                clearInterval(recordingTimerRef.current);
                recordingTimerRef.current = null;
              }
            }
          }, 5000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  /**
   * Move to next phase (called manually or automatically)
   */
  const moveToNextPhase = () => {
    if (currentPhaseIndex < PHASES.length - 1) {
      setCurrentPhaseIndex(prev => prev + 1);
      setPhaseStatus('idle');
      setCountdown(5);
      setRecordingTime(30);
      setStatusMessage('');
      setError(null);
      
      // Clear any remaining timers
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
      if (phaseTimeoutRef.current) {
        clearTimeout(phaseTimeoutRef.current);
        phaseTimeoutRef.current = null;
      }
    }
  };

  /**
   * Handle all phases completion
   */
  const handleAllPhasesComplete = () => {
    setStatusMessage('All phases completed! Redirecting to analysis...');
    setTimeout(() => {
      disconnectDevice();
      navigate(`/analysis/${sessionId}`);
    }, 2000);
  };

  /**
   * Reset current phase
   */
  const resetPhase = () => {
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    if (phaseTimeoutRef.current) clearTimeout(phaseTimeoutRef.current);
    setPhaseStatus('idle');
    setCountdown(5);
    setRecordingTime(30);
    setStatusMessage('');
    setError(null);
  };

  const currentPhase = PHASES[currentPhaseIndex];
  const canStart = isConnected && phaseStatus === 'idle';
  const isActive = phaseStatus === 'countdown' || phaseStatus === 'recording';

  return (
    <div className="guided-measurement">
      <div className="page-header">
        <h1 className="page-title">Guided Tremor Measurement</h1>
        <p className="page-subtitle">Session ID: {sessionId}</p>
      </div>

      {/* Connection Status */}
      <div className="card">
        <h2>Device Connection</h2>
        <div className="connection-status">
          <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? '●' : '○'}
          </div>
          <span>{isConnected ? 'Connected' : 'Not Connected'}</span>
          {connectionStatus && <span className="status-text"> - {connectionStatus}</span>}
        </div>
        <div className="connection-actions">
          {!isConnected ? (
            <button 
              onClick={connectToDevice}
              className="btn btn-primary"
              disabled={!navigator.bluetooth}
            >
              Connect to ESP32
            </button>
          ) : (
            <button 
              onClick={disconnectDevice}
              className="btn btn-secondary"
            >
              Disconnect
            </button>
          )}
        </div>
        {!navigator.bluetooth && (
          <div className="warning">
            Web Bluetooth is not supported. Please use Chrome, Edge, or Opera browser.
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="card error-card">
          <div className="error">{error}</div>
          {phaseStatus === 'error' && (
            <button onClick={resetPhase} className="btn btn-secondary" style={{ marginTop: '12px' }}>
              Reset Phase
            </button>
          )}
        </div>
      )}

      {/* Phase Progress */}
      <div className="card">
        <h2>Measurement Progress</h2>
        <div className="phase-progress">
          {PHASES.map((phase, index) => (
            <div 
              key={phase.id} 
              className={`phase-indicator ${
                index < currentPhaseIndex ? 'completed' : 
                index === currentPhaseIndex ? 'active' : 
                'pending'
              }`}
            >
              <div className="phase-number">{index + 1}</div>
              <div className="phase-label">{phase.label}</div>
              {completedPhases.includes(phase.id) && (
                <div className="phase-check">✓</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Current Phase Card */}
      {currentPhase && (
        <div className="card phase-card">
          <h2>{currentPhase.label}</h2>
          <p className="phase-instructions">{currentPhase.instructions}</p>

          {/* Countdown Display */}
          {phaseStatus === 'countdown' && (
            <div className="timer-display countdown-display">
              <div className="timer-value">{countdown}</div>
              <div className="timer-label">Starting in...</div>
            </div>
          )}

          {/* Recording Display */}
          {phaseStatus === 'recording' && (
            <div className="timer-display recording-display">
              <div className="timer-value">{recordingTime}</div>
              <div className="timer-label">Recording... (seconds remaining)</div>
              <div className="recording-indicator">●</div>
            </div>
          )}

          {/* Completed Display */}
          {phaseStatus === 'completed' && (
            <div className="success-message">
              ✓ Phase completed successfully
            </div>
          )}

          {/* Status Message */}
          {statusMessage && phaseStatus !== 'countdown' && phaseStatus !== 'recording' && (
            <div className="status-message">{statusMessage}</div>
          )}

          {/* Action Buttons */}
          <div className="phase-actions">
            {phaseStatus === 'idle' && (
              <button 
                onClick={startMeasurement}
                className="btn btn-primary"
                disabled={!canStart}
              >
                Start Measurement
              </button>
            )}
            {isActive && (
              <button 
                onClick={resetPhase}
                className="btn btn-secondary"
                disabled={true}
              >
                Recording in Progress...
              </button>
            )}
            {phaseStatus === 'completed' && currentPhaseIndex < PHASES.length - 1 && (
              <button 
                onClick={moveToNextPhase}
                className="btn btn-primary"
              >
                Continue to Next Phase
              </button>
            )}
          </div>
        </div>
      )}

      {/* Session Info */}
      <div className="card">
        <h3>Session Information</h3>
        <p><strong>Session ID:</strong> {sessionId}</p>
        <p><strong>Completed Phases:</strong> {completedPhases.length} / {PHASES.length}</p>
        {completedPhases.length > 0 && (
          <p><strong>Completed:</strong> {completedPhases.join(', ')}</p>
        )}
      </div>
    </div>
  );
}

export default GuidedMeasurement;
