# Quick Start Guide

## 🚀 5-Minute Setup

### Step 1: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 2: Start Backend Server

```bash
# The server will use local file storage by default
npm start
```

You should see:
```
✅ Using local file storage
🚀 Tremor Screening API running on port 3001
```

### Step 3: Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### Step 4: Start Frontend

```bash
npm start
```

The browser will open automatically at `http://localhost:3000`

## 📝 Testing the Application

### 1. Submit Test Tremor Data

Navigate to **Data Reception** page and fill in:
- Session ID: Click "Generate UUID" or use: `550e8400-e29b-41d4-a716-446655440000`
- Phase: Select "rest"
- Dominant Frequency: `5.2` (Hz)
- Peak Amplitude: `0.0045`
- Power Spectral Density: `0.00012`
- Session Day: `1`

Click **Submit Tremor Data**

### 2. View Dashboard

Go to **Dashboard** to see your session listed.

### 3. Complete Questionnaire

Click **Questionnaire** button on the session card, or navigate to:
`http://localhost:3000/questionnaire/[YOUR_SESSION_ID]`

Fill in the questionnaire and submit.

### 4. View Analysis

Navigate to **Analysis** page to see:
- Classification summary
- Frequency trend chart
- Amplitude comparison chart
- Questionnaire score breakdown

### 5. Generate PDF Report

Click **Generate PDF Report** to download a comprehensive report.

## 🔧 Optional: MongoDB Setup

If you want to use MongoDB instead of local file storage:

1. Install MongoDB locally or use MongoDB Atlas
2. Edit `backend/.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/tremor_screening
   ```
3. Restart the backend server

## 🐛 Troubleshooting

### Port Already in Use
- Backend: Change `PORT` in `backend/.env`
- Frontend: React will prompt to use a different port

### API Connection Failed
- Ensure backend is running on port 3001
- Check `frontend/.env` has: `REACT_APP_API_URL=http://localhost:3001/api`

### Charts Not Displaying
- Ensure all dependencies installed: `npm install` in frontend
- Check browser console for errors

## 📊 Example API Calls

### Using curl:

```bash
# Submit tremor data
curl -X POST http://localhost:3001/api/tremor \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "phase": "rest",
    "dominant_frequency_hz": 5.2,
    "peak_amplitude": 0.0045,
    "power_spectral_density": 0.00012,
    "session_day": 1,
    "sampling_duration_sec": 30
  }'

# Get all sessions
curl http://localhost:3001/api/tremor

# Get sessions for specific patient
curl http://localhost:3001/api/tremor/550e8400-e29b-41d4-a716-446655440000
```

## ✅ Verification Checklist

- [ ] Backend server running on port 3001
- [ ] Frontend running on port 3000
- [ ] Can submit tremor data via form
- [ ] Dashboard shows submitted sessions
- [ ] Can complete questionnaire
- [ ] Charts display on analysis page
- [ ] PDF report generates successfully

## 🎯 Next Steps

1. Integrate with your ESP32 device
2. Customize classification rules if needed
3. Add authentication if required
4. Deploy to production server
5. Configure HTTPS for production
