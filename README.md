# TuwuhAI

**AI-Powered Plant Disease Detection and Monitoring Platform**

TuwuhAI is an AI-powered plant health platform designed to help users identify potential plant diseases, understand plant health conditions, and monitor plant growth through image-based analysis.

The application integrates Google's Gemini API to analyze plant images and provide disease identification, confidence scores, and relevant recommendations. It also provides plant catalogs, diagnosis history, AI-assisted chat, and plant monitoring features in one platform.

## Features

### 1. Plant Disease Detection
- Analyze plant images using Google's Gemini API.
- Support image uploads from camera and gallery.
- Support JPEG, PNG, and WebP formats.
- Image validation with a maximum upload size of 10 MB.
- Optional plant name and symptom descriptions.
- AI-generated disease identification and confidence scores.
- Match analysis results with the plant and disease catalog.

### 2. Plant Catalog
- Browse available plant information.
- Explore plant disease information.
- Search and sort catalog entries.
- Paginated catalog data.
- Public access without authentication.

### 3. Diagnosis History
- Store previous plant diagnosis results.
- View diagnosis details and associated images.
- Paginated diagnosis history.
- User-specific data access and ownership protection.

### 4. AI Chat Assistant
- AI-assisted conversations about plant health.
- Contextual conversations based on diagnosis results.
- General plant-related questions.
- Persistent conversation history.

### 5. Plant Monitoring
- Register plants from the existing catalog or add custom plants.
- Record plant observations over time.
- Attach multiple images to each observation.
- Optionally use AI to analyze plant observations.
- Maintain individual monitoring records for each user.

### 6. Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using Argon2.
- Protected endpoints using Bearer authentication.
- User-specific resource access.

## Technology Stack

| Category | Technology |
|---|---|
| Backend | Python, FastAPI |
| Database ORM | SQLAlchemy |
| Database Migration | Alembic |
| Authentication | JWT, Argon2 |
| AI Integration | Google Gemini API |
| AI SDK | google-genai |
| Image Processing | Pillow |
| Frontend | React, TypeScript |
| API Architecture | REST API |

## Project Structure

```text
tuwuhai/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── alembic/
│   ├── storage/
│   ├── tests/
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   └── src/
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Python 3.12 or later
- Node.js and npm
- A supported relational database
- Google Gemini API key

### 1. Clone Repository

```bash
git clone <repository-url>
cd tuwuhai
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

Create a `.env` file inside the backend directory and configure the required application settings, database connection, authentication secret, and Gemini API credentials.

Do not commit environment files or expose API credentials in the repository.

### 4. Database Migration

Run database migrations:

```bash
python -m alembic upgrade head
```

### 5. Run Backend Server

Start the FastAPI development server:

```bash
python -m uvicorn app.main:app --reload
```

Backend API will be available at:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### 6. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server using the script configured in `package.json`:

```bash
npm run dev
```

## API Overview

The backend exposes a versioned REST API under:

```text
/api/v1
```

Main API modules include:

| Module | Description |
|---|---|
| Authentication | Registration, login, and user profile |
| Plants | Plant catalog |
| Diseases | Disease catalog |
| Diagnosis | Plant disease detection and history |
| Chat | AI-assisted conversations |
| Plant Monitoring | Personal plant records and observations |

For detailed endpoint specifications, refer to the interactive API documentation at `/docs`.

## Testing

Run the backend test suite from the backend directory:

```bash
pytest
```

## Security

TuwuhAI implements several security measures:

- Password hashing using Argon2.
- JWT-based authentication.
- Protected API endpoints.
- User ownership validation for private resources.
- Image type and file size validation.
- Upload cleanup when database operations fail.
- Protection against unauthorized access to user data.
- Prompt-injection safeguards for AI image analysis.

## AI Integration

TuwuhAI uses Google's Gemini API for image analysis and AI-assisted conversations.

The current implementation relies on an external AI service rather than locally hosted machine learning models.

This approach keeps the application lightweight while providing AI-powered plant analysis capabilities.

## Project Status

TuwuhAI is an ongoing development project.

The current implementation includes authentication, plant disease detection, plant and disease catalogs, diagnosis history, AI chat, and plant monitoring.

Further improvements may include expanded plant and disease datasets, enhanced AI analysis, and additional plant health monitoring capabilities.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
