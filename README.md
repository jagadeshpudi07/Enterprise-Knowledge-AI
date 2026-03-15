# Enterprise Knowledge AI Assistant

A modern, responsive RAG (Retrieval-Augmented Generation) application built with React, FastAPI, and Google Gemini.

## 🚀 Features
- **QA Chat**: Natural language questions about your uploaded documents.
- **Semantic Search**: Fast, vector-based search across PDFs, DOCX, and TXT files.
- **Responsive Design**: Optimized for both Desktop and Mobile with a vertical scrolling flow.
- **Modern UI**: Emerald Midnight dark mode with glassmorphism and floating effects.
- **Document Hub**: Persistent upload status and multi-file support.

## 🛠️ Technology Stack
- **Frontend**: React, Lucide React, Axios
- **Backend**: FastAPI, LangChain, FAISS (Vector DB), Sentence-Transformers
- **AI**: Google Gemini (gemini-2.0-flash-lite)

## 📋 Prerequisites
- Python 3.8+
- Node.js & npm
- Google Gemini API Key

## 🔧 Installation

### 1. Backend Setup
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
```
Create a `.env` file in the `backend` folder:
```env
GOOGLE_API_KEY=your_key_here
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```

## 🚦 How to Run
1. Start the backend: `cd backend && uvicorn main:app --reload`
2. Start the frontend: `cd frontend && npm run dev`
3. Upload your documents and start asking questions!
