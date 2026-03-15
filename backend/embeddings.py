from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings

def get_text_chunks(documents):
    """
    Splits LangChain documents into smaller chunks for embeddings.
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,
        length_function=len
    )
    chunks = text_splitter.split_documents(documents)
    return chunks

_embeddings_model = None

def get_embeddings_model():
    """
    Returns the HuggingFace embeddings model (sentence-transformers/all-MiniLM-L6-v2 by default).
    Loads it exactly once into memory and returns the cached instance.
    """
    global _embeddings_model
    if _embeddings_model is None:
        _embeddings_model = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    return _embeddings_model
