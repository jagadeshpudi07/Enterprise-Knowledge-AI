import os
import re
from langchain_community.vectorstores import FAISS
from langchain_google_genai import ChatGoogleGenerativeAI
from embeddings import get_text_chunks, get_embeddings_model

def clean_text(text):
    """
    Removes excessive newlines and whitespace that often come from PDF extraction.
    """
    if not text:
        return ""
    # Replace 3 or more newlines with exactly 2
    text = re.sub(r'\n{3,}', '\n\n', text)
    # Strip leading/trailing whitespace from each line and join back
    lines = [line.strip() for line in text.split('\n')]
    return '\n'.join(lines).strip()

def create_or_update_vectorstore(documents, vectorstore_path="vector_db"):
    """
    Takes loaded documents, splits them, and stores/updates them in FAISS.
    """
    chunks = get_text_chunks(documents)
    embeddings = get_embeddings_model()
    
    if os.path.exists(vectorstore_path):
        # Load existing and add new docs
        vectorstore = FAISS.load_local(vectorstore_path, embeddings, allow_dangerous_deserialization=True)
        vectorstore.add_documents(chunks)
        vectorstore.save_local(vectorstore_path)
    else:
        # Create new vectorstore
        vectorstore = FAISS.from_documents(chunks, embeddings)
        vectorstore.save_local(vectorstore_path)
        
    return vectorstore

def get_qa_response(query: str, chat_history: list, vectorstore_path="vector_db"):
    """
    Retrieves documents and generates an answer using ChatGoogleGenerativeAI.
    """
    embeddings = get_embeddings_model()
    if not os.path.exists(vectorstore_path):
        return {"answer": "No documents have been indexed yet.", "source_documents": []}
        
    vectorstore = FAISS.load_local(vectorstore_path, embeddings, allow_dangerous_deserialization=True)
    docs = vectorstore.similarity_search(query, k=3)
    
    context = "\n\n".join([doc.page_content for doc in docs])
    context = clean_text(context)
    
    history_str = ""
    for u_msg, a_msg in chat_history:
        history_str += f"User: {u_msg}\nAI: {a_msg}\n"
        
    api_key = os.environ.get("GOOGLE_API_KEY", "")
    if not api_key or api_key == "your_google_api_key_here":
        return {
            "answer": f"⚠️ **Google API Key Missing**\nPlease configure your `GOOGLE_API_KEY` in `backend/.env` to get AI-generated answers.\n\n**Here are the raw extracted document contents instead:**\n\n{context}",
            "source_documents": docs
        }
        
    prompt = f"""Use the following pieces of context to answer the user's question.
If you don't know the answer, just say that you don't know, don't try to make up an answer.

Context:
{context}

Chat History:
{history_str}

User Question: {query}
Answer:"""

    # Use gemini-2.0-flash-lite for better speed and lighter token usage
    llm = ChatGoogleGenerativeAI(model="models/gemini-2.0-flash-lite", temperature=0)
    try:
        response = llm.invoke(prompt)
        answer = response.content if hasattr(response, 'content') else str(response)
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
            return {
                "answer": "⏳ **Rate Limit Reached (Free Tier)**\n\nThe Google Gemini free tier is temporarily busy. Please wait about 30 seconds and try again.\n\n**In the meantime, here is the relevant information I found in your documents:**\n\n" + context,
                "source_documents": docs
            }
        
        print(f"Error calling Gemini API: {e}")
        return {
            "answer": f"❌ **Error calling Gemini API**: {error_msg}\n\n**Extracted Document Content:**\n\n{context}",
            "source_documents": docs
        }
    
    return {
        "answer": answer,
        "source_documents": docs
    }

def search_documents(query: str, k: int = 3, vectorstore_path="vector_db"):
    """
    Performs a semantic search directly on the vector database.
    """
    embeddings = get_embeddings_model()
    if not os.path.exists(vectorstore_path):
        return []
        
    vectorstore = FAISS.load_local(vectorstore_path, embeddings, allow_dangerous_deserialization=True)
    docs = vectorstore.similarity_search(query, k=k)
    return docs
