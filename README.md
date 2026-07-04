# Jarvis AI — Intelligent Assistant & Resume Analyzer

Jarvis AI is a sleek, dual-purpose application built with a React frontend and a Flask backend. It functions as both a powerful AI chat assistant and a specialized resume analyzer, utilizing the blazing-fast Groq API and Meta's LLaMA 4 model.

## ✨ Features

### 💬 Chat Assistant
- **Multimodal AI**: Chat with LLaMA 4 for coding, writing, and general queries.
- **Document Analysis**: Upload PDFs to have the AI read and summarize them.
- **Image Support**: Upload images for the AI to analyze and describe.
- **Conversation Memory**: The chatbot remembers your chat history for seamless follow-up questions.

### 📄 Resume Analyzer (ATS Matcher)
- **AI-Powered Review**: Upload a resume PDF to receive an executive summary, strengths, weaknesses, and actionable improvement tips.
- **Job Matching (ATS Scoring)**: Paste a job description to see how well your resume matches. Get an ATS score, matched keywords, and a skill gap analysis.
- **Best-Fit Roles**: The AI recommends job titles best suited for your resume.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Vanilla CSS (Monochrome Black & White Design System)
- **Backend**: Python, Flask, PyPDF (for PDF extraction)
- **AI Model**: Meta LLaMA 4 (via Groq API)

## 🚀 Getting Started

### Prerequisites
- Node.js & npm
- Python 3.8+
- A [Groq API Key](https://console.groq.com/keys)

### 1. Clone & Setup
Clone the repository and install both frontend and backend dependencies.

**Frontend Setup:**
```bash
npm install
```

**Backend Setup:**
```bash
# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows:
.venv\Scripts\activate
# On Mac/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Environment Variables
Create a `.env` file in the root of your project and add your Groq API key:
```ini
GROQ_API_KEY=your_groq_api_key_here
PORT=5000
```

### 3. Running the App

You will need two terminal windows to run both the frontend and backend simultaneously.

**Terminal 1 (Backend - Flask):**
```bash
.venv\Scripts\activate
python server.py
# Runs on http://localhost:5000
```

**Terminal 2 (Frontend - Vite):**
```bash
npm run dev
# Runs on http://localhost:5173
```

Open `http://localhost:5173` in your browser and start chatting!

## 🎨 Design
The application features a premium, modern, black-and-white monochrome aesthetic with micro-animations and smooth transitions for a highly polished user experience.

---
*Built with ❤️ and powered by Groq LLaMA 4.*
