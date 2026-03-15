import os
import shutil
from dotenv import load_dotenv

load_dotenv()
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from document_loader import load_document
from rag_pipeline import create_or_update_vectorstore, get_qa_response, search_documents

app = FastAPI(title="Enterprise Knowledge AI Assistant")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DOCS_DIR = os.path.join(os.path.dirname(__file__), "data", "company_docs")
VECTOR_DB_DIR = os.path.join(os.path.dirname(__file__), "vector_db")

os.makedirs(DOCS_DIR, exist_ok=True)

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    query: str
    history: list[ChatMessage] = []

@app.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    """
    Uploads a document, saves it to disk, and indexes it in the vector DB.
    """
    try:
        file_path = os.path.join(DOCS_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # 1. Load Document
        docs = load_document(file_path)
        
        # 2. Chunk and Store in FAISS
        create_or_update_vectorstore(docs, VECTOR_DB_DIR)
        
        return {"filename": file.filename, "message": "Document uploaded and indexed successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
def chat(request: ChatRequest):
    """
    Answers questions using the RAG pipeline.
    """
    try:
        # Parse history
        chat_history = []
        user_msg = None
        for msg in request.history:
            if msg.role == "user":
                user_msg = msg.content
            elif msg.role == "ai" and user_msg is not None:
                chat_history.append((user_msg, msg.content))
                user_msg = None

        response = get_qa_response(request.query, chat_history, VECTOR_DB_DIR)
        
        # Extract sources
        sources = []
        if "source_documents" in response:
            for doc in response["source_documents"]:
                sources.append({
                    "content": doc.page_content,
                    "metadata": doc.metadata
                })
                
        return {
            "answer": response["answer"],
            "sources": sources
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class SearchRequest(BaseModel):
    query: str
    k: int = 5

@app.post("/search")
def search(request: SearchRequest):
    """
    Directly searches the vector database for relevant text chunks.
    """
    try:
        docs = search_documents(request.query, k=request.k, vectorstore_path=VECTOR_DB_DIR)
        
        results = []
        for doc in docs:
            results.append({
                "content": doc.page_content,
                "metadata": doc.metadata
            })
            
        return {"results": results}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/status")
def get_status():
    """
    Checks if there are any documents indexed in the vector database.
    """
    return {"isIndexed": os.path.exists(VECTOR_DB_DIR)}

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Enterprise Knowledge AI API is running"}
