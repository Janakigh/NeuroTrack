# Project Structure Overview

## Complete Folder Structure

```
SRP_!/
├── .gitignore
├── README.md
├── PROJECT_STRUCTURE.md
│
├── backend/
│   ├── src/
│   │   ├── server.js                    # Express server entry point
│   │   ├── models/
│   │   │   └── TremorSession.js        # Data model for tremor sessions
│   │   ├── services/
│   │   │   ├── tremorClassification.js # Core classification logic
│   │   │   └── dataStorage.js          # Storage abstraction (MongoDB/local)
│   │   ├── controllers/
│   │   │   ├── tremorController.js     # Tremor data handlers
│   │   │   ├── questionnaireController.js # Questionnaire handlers
│   │   │   └── reportController.js     # PDF report generation handler
│   │   ├── routes/
│   │   │   ├── tremorRoutes.js         # Tremor API routes
│   │   │   ├── questionnaireRoutes.js # Questionnaire API routes
│   │   │   └── reportRoutes.js         # Report API routes
│   │   └── utils/
│   │       └── pdfGenerator.js         # PDF generation with charts
│   ├── data/                            # Local file storage (auto-created)
│   │   ├── sessions.json
│   │   └── questionnaires.json
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   ├── index.html                   # HTML template
    │   ├── manifest.json                # PWA manifest
    │   └── service-worker.js            # Service worker for offline support
    ├── src/
    │   ├── index.js                     # React entry point
    │   ├── index.css                    # Global styles
    │   ├── App.js                       # Main app component with routing
    │   ├── App.css                      # App-level styles
    │   ├── pages/
    │   │   ├── Dashboard.js             # Session overview dashboard
    │   │   ├── Dashboard.css
    │   │   ├── DataReception.js         # ESP32 data input form
    │   │   ├── DataReception.css
    │   │   ├── Questionnaire.js         # Clinical questionnaire
    │   │   ├── Questionnaire.css
    │   │   ├── Analysis.js              # Analysis & visualization page
    │   │   ├── Analysis.css
    │   │   ├── Report.js                 # PDF report generation page
    │   │   └── Report.css
    │   ├── components/
    │   │   ├── Navigation.js             # Top navigation bar
    │   │   ├── Navigation.css
    │   │   ├── LikertScale.js           # Likert scale input component
    │   │   ├── LikertScale.css
    │   │   ├── ClassificationSummary.js # Classification display component
    │   │   ├── ClassificationSummary.css
    │   │   └── charts/
    │   │       ├── FrequencyChart.js     # Frequency trend chart
    │   │       ├── AmplitudeChart.js     # Phase amplitude comparison
    │   │       └── QuestionnaireChart.js # Questionnaire scores chart
    │   └── services/
    │       └── api.js                    # Axios API client
    ├── package.json
    └── .env.example
```

## Key Files Explained

### Backend Core Files

1. **server.js** - Express server setup, middleware, route mounting
2. **tremorClassification.js** - Biomedical classification rules:
   - Frequency-based classification (4-6 Hz, 5-8 Hz, 8-12 Hz)
   - Phase dominance analysis
   - Confidence scoring
   - Questionnaire alignment adjustment

3. **dataStorage.js** - Storage abstraction layer:
   - MongoDB support (optional)
   - Local file storage fallback
   - CRUD operations for sessions and questionnaires

4. **pdfGenerator.js** - PDF report generation:
   - Uses PDFKit for document creation
   - ChartJS Node Canvas for graph generation
   - Embeds multiple charts and analysis

### Frontend Core Files

1. **App.js** - React Router setup with all routes
2. **Dashboard.js** - Overview of all sessions
3. **DataReception.js** - Form to receive ESP32 data
4. **Questionnaire.js** - Multi-section clinical questionnaire
5. **Analysis.js** - Visualization and classification display
6. **Report.js** - PDF generation trigger

### Chart Components

- **FrequencyChart.js** - Line chart showing frequency trends over days
- **AmplitudeChart.js** - Bar chart comparing amplitudes across phases
- **QuestionnaireChart.js** - Bar chart showing questionnaire scores

## Data Flow Architecture

```
ESP32 Device
    ↓ (POST /api/tremor)
Backend API
    ↓ (Validate & Store)
Data Storage (MongoDB/Local)
    ↓ (Classify)
Classification Service
    ↓ (Return Result)
Frontend Dashboard
    ↓ (User Action)
Questionnaire Submission
    ↓ (POST /api/questionnaire)
Backend (Adjust Confidence)
    ↓ (Display)
Analysis Page (Charts)
    ↓ (Generate Report)
PDF Generator
    ↓ (Download)
User
```

## Module Dependencies

### Backend
- express - Web framework
- mongoose - MongoDB ODM (optional)
- pdfkit - PDF generation
- chartjs-node-canvas - Chart rendering for PDF
- cors - Cross-origin resource sharing
- dotenv - Environment variables

### Frontend
- react - UI library
- react-router-dom - Routing
- recharts - Chart visualization
- axios - HTTP client

## Storage Options

1. **MongoDB** (Production):
   - Set `MONGODB_URI` in `.env`
   - Automatic schema creation
   - Persistent storage

2. **Local File Storage** (Development):
   - Leave `MONGODB_URI` empty
   - JSON files in `backend/data/`
   - Auto-created on first run
