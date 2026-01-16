# Tremor Screening PWA

A Progressive Web Application for clinical tremor screening using pre-extracted IMU features from ESP32 wearable devices.

## 🏗️ Project Structure

```
SRP_!/
├── backend/                 # Node.js Express API
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Business logic
│   │   ├── models/         # Data models
│   │   ├── services/       # Classification & analysis services
│   │   ├── utils/          # Utilities (PDF, validation)
│   │   └── server.js       # Express server entry
│   ├── data/               # Local file storage (auto-created)
│   ├── package.json
│   └── .env.example
│
├── frontend/               # React PWA
│   ├── public/
│   │   ├── manifest.json   # PWA manifest
│   │   ├── service-worker.js
│   │   └── index.html
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── charts/     # Chart components
│   │   │   ├── Navigation.js
│   │   │   ├── LikertScale.js
│   │   │   └── ClassificationSummary.js
│   │   ├── pages/          # Page components
│   │   │   ├── Dashboard.js
│   │   │   ├── DataReception.js
│   │   │   ├── Questionnaire.js
│   │   │   ├── Analysis.js
│   │   │   └── Report.js
│   │   ├── services/       # API services
│   │   ├── App.js          # Main app component
│   │   └── index.js        # Entry point
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** and npm (or yarn)
- **MongoDB** (optional - if not provided, uses local file storage)
- **Canvas dependencies** (for PDF chart generation):
  - Windows: Usually auto-installed
  - Linux: `sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev`
  - macOS: `brew install pkg-config cairo pango libpng jpeg giflib librsvg`

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment:
```bash
# Copy example env file
# On Windows: copy .env.example .env
# On Linux/Mac: cp .env.example .env
```

4. Edit `.env` file (optional - defaults work for local development):
```env
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/tremor_screening
# Leave MONGODB_URI empty to use local file storage
```

5. Start the server:
```bash
npm start
# Or for development with auto-reload:
npm run dev
```

Backend runs on `http://localhost:3001`

**Note:** If MongoDB is not configured, the system will automatically use local file storage in `backend/data/` directory.

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment:
```bash
# Copy example env file
# On Windows: copy .env.example .env
# On Linux/Mac: cp .env.example .env
```

4. Edit `.env` file:
```env
REACT_APP_API_URL=http://localhost:3001/api
```

5. Start the development server:
```bash
npm start
```

Frontend runs on `http://localhost:3000` and opens automatically in your browser.

### Production Build

**Frontend:**
```bash
cd frontend
npm run build
```
This creates an optimized production build in `frontend/build/`

**Backend:**
```bash
cd backend
NODE_ENV=production npm start
```

## 📋 Features

- **Data Reception**: Accepts ESP32 tremor feature payloads via REST API
- **Classification**: Rule-based tremor type classification (Physiological, Parkinsonian, Essential)
- **Questionnaire**: Multi-section clinical questionnaire with Likert scales
- **Visualization**: Interactive medical-style charts (Recharts)
- **Reports**: PDF generation with embedded graphs (PDFKit)
- **PWA**: Offline support and installable as standalone app
- **Storage**: MongoDB or local file storage support

## 🔬 Classification Logic

### Frequency-Based Rules
- **Physiological Tremor**: 8–12 Hz
  - Normal physiological tremor range
  - No phase dominance required
  
- **Parkinsonian Tremor**: 4–6 Hz
  - Must be dominant in **rest phase**
  - Validated by questionnaire (slowness, stiffness, balance issues)
  
- **Essential/Other Tremor**: 5–8 Hz
  - Must be dominant in **postural/action phases**
  - Often associated with handwriting difficulty

### Confidence Scoring
- **High**: 
  - Clear frequency match
  - Phase dominance confirmed
  - Questionnaire alignment (if available)
  
- **Medium**: 
  - Frequency match
  - Some phase inconsistencies
  - Limited questionnaire alignment
  
- **Low**: 
  - Ambiguous frequency range
  - Conflicting phase indicators
  - No clear pattern

## 📊 Data Flow

1. **Data Reception**: ESP32 sends tremor features → `POST /api/tremor`
2. **Storage**: Backend validates and stores session data
3. **Classification**: Backend performs rule-based classification
4. **Dashboard**: Frontend displays all sessions with classifications
5. **Questionnaire**: User completes clinical questionnaire → `POST /api/questionnaire`
6. **Analysis**: System combines sensor data + questionnaire → Adjusted confidence
7. **Visualization**: Interactive charts display trends and comparisons
8. **Report**: Generate PDF report → `GET /api/report/:sessionId`
9. **Download**: PDF contains all analysis, graphs, and medical disclaimer

## 📡 API Endpoints

### Tremor Data
- `POST /api/tremor` - Submit tremor session data
- `GET /api/tremor` - Get all sessions (dashboard)
- `GET /api/tremor/:sessionId` - Get sessions for specific patient

### Questionnaire
- `POST /api/questionnaire` - Submit questionnaire
- `GET /api/questionnaire/:sessionId` - Get questionnaire for patient

### Reports
- `GET /api/report/:sessionId` - Generate and download PDF report

### Health
- `GET /health` - Health check endpoint

## 📝 Data Payload Format

### Tremor Session (from ESP32)
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "phase": "rest",
  "dominant_frequency_hz": 5.2,
  "peak_amplitude": 0.0045,
  "power_spectral_density": 0.00012,
  "session_day": 1,
  "sampling_duration_sec": 30
}
```

### Questionnaire Submission
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "age": 65,
  "symptomDuration": 24,
  "medication": true,
  "lossOfSmell": 3,
  "sleepDisorder": 2,
  "constipation": 1,
  "anxietyDepression": 2,
  "slownessOfMovement": 4,
  "muscleStiffness": 3,
  "balanceIssues": 2,
  "handwritingDifficulty": 3
}
```

## 🏥 Medical Disclaimer

**IMPORTANT**: This is a **screening tool**, not a diagnostic system. 

- Results should be interpreted by qualified healthcare professionals
- This tool is intended for screening purposes only
- Does not replace clinical evaluation or medical diagnosis
- All classifications are rule-based approximations
- Always consult with healthcare providers for medical decisions

## 🛠️ Development

### Code Structure

**Backend:**
- `src/services/tremorClassification.js` - Core classification logic
- `src/services/dataStorage.js` - Storage abstraction (MongoDB/local)
- `src/utils/pdfGenerator.js` - PDF report generation
- `src/controllers/` - Request handlers
- `src/routes/` - API route definitions

**Frontend:**
- `src/pages/` - Main page components
- `src/components/charts/` - Recharts visualization components
- `src/services/api.js` - Axios API client
- `src/components/` - Reusable UI components

### Key Technologies

- **Backend**: Node.js, Express, PDFKit, ChartJS Node Canvas
- **Frontend**: React, React Router, Recharts, Axios
- **Storage**: MongoDB (optional) or local JSON files
- **PWA**: Service Worker, Web App Manifest

## 🐛 Troubleshooting

### Backend Issues
- **Port already in use**: Change `PORT` in `.env`
- **MongoDB connection failed**: System will fallback to local file storage
- **PDF generation fails**: Ensure `chartjs-node-canvas` dependencies are installed

### Frontend Issues
- **API connection failed**: Check `REACT_APP_API_URL` in `.env`
- **Charts not rendering**: Ensure Recharts is installed
- **Service worker not registering**: Check browser console for errors

## 📝 License

For clinical/research use only. Not for commercial distribution without proper medical device certification.

## 👥 Contributing

This is a clinical screening tool. Any modifications should maintain:
- Medical accuracy of classification rules
- Data privacy and security
- Clear medical disclaimers
- Clinical validation requirements
