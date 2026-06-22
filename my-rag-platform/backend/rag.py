import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from langchain_community.document_loaders import PyPDFLoader
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from dotenv import load_dotenv
import google.generativeai as genai

# ========================
# LOAD ENV
# ========================
load_dotenv()

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY not found")

genai.configure(api_key=GOOGLE_API_KEY)

# Use stable Gemini model
model = genai.GenerativeModel("gemini-2.0-flash")

# ========================
# FASTAPI APP
# ========================
app = FastAPI()

# ========================
# EMBEDDINGS (LOCAL - STABLE)
# ========================
embeddings = HuggingFaceEmbeddings(
    model_name="all-MiniLM-L6-v2"
)

# ========================
# VECTOR DB
# ========================
db = Chroma(
    persist_directory="./db",
    embedding_function=embeddings
)

# ========================
# PDF UPLOAD
# ========================
@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    try:
        file_path = f"temp_{file.filename}"

        # Save file
        with open(file_path, "wb") as f:
            f.write(await file.read())

        # Load PDF
        loader = PyPDFLoader(file_path)
        docs = loader.load()

        # Split text
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=500,
            chunk_overlap=50
        )
        chunks = splitter.split_documents(docs)

        # Store in DB
        db.add_documents(chunks)

        # cleanup
        os.remove(file_path)

        return {
            "message": "PDF processed successfully",
            "chunks": len(chunks)
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ========================
# CHAT ENDPOINT
# ========================
@app.post("/chat")
async def chat(query: str):
    try:
        docs = db.similarity_search(query, k=3)
        context = "\n\n".join([d.page_content for d in docs])

        prompt = f"""
You are a helpful assistant.
Use the context below.

Context:
{context}

Question:
{query}
"""

        response = model.generate_content(prompt)

        return {"answer": response.text}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))