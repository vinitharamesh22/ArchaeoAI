# ArchaeoAI – AI-Powered Archaeological Discovery Platform

## Overview
ArchaeoAI is an AI-powered platform designed to support archaeological research and discovery through modern technology. It aims to simplify the exploration, analysis, and management of archaeological information.

## Features
- AI-assisted archaeological information analysis
- User authentication
- Interactive web interface
- Organized archaeological project data
- Backend API integration

## Technology Stack
- **Frontend:** React, TypeScript, Vite
- **Backend:** Python, FastAPI
- **Authentication:** Google OAuth (if configured)

## Project Structure

```text
ArchaeoAI/
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
├── backend/
│   ├── app/
│   ├── requirements.txt
│   └── ...
└── README.md
```

## Getting Started

### Frontend
1. Navigate to the frontend directory.
2. Install dependencies using `npm install`.
3. Start the development server using `npm run dev`.

### Backend
1. Navigate to the backend directory.
2. Install dependencies using `pip install -r requirements.txt`.
3. Configure the required environment variables.
4. Start the backend using the appropriate command specified in the project instructions.

## Installation
Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

## License
This project is intended for educational and research purposes.

## Not yet verified
This code compiles but was not run end to end here: it needs your Google credentials, a database and a browser.
Expect to debug redirect URI mismatches on first run.
