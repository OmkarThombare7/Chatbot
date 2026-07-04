import base64
import os
from io import BytesIO
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from groq import Groq

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

app = Flask(__name__)


def extract_pdf_text(file_bytes):
    try:
        from pypdf import PdfReader

        reader = PdfReader(BytesIO(file_bytes))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n\n".join(page for page in pages if page).strip()
    except Exception:
        return ""


def build_request_content(message, uploaded_files):
    if not uploaded_files:
        return message or "Please help me with this request."

    content = [{"type": "text", "text": message or "Please analyze the uploaded file(s)."}]

    for file_storage in uploaded_files:
        filename = (file_storage.filename or "upload").lower()
        file_bytes = file_storage.read()
        mime_type = file_storage.mimetype or "application/octet-stream"

        if mime_type.startswith("image/"):
            encoded = base64.b64encode(file_bytes).decode("utf-8")
            content.append({
                "type": "image_url",
                "image_url": {"url": f"data:{mime_type};base64,{encoded}"},
            })
        elif filename.endswith(".pdf"):
            extracted_text = extract_pdf_text(file_bytes)
            if extracted_text:
                content[0]["text"] = (
                    content[0]["text"]
                    + "\n\nExtracted PDF text:\n"
                    + extracted_text
                )
            else:
                content[0]["text"] = (
                    content[0]["text"]
                    + "\n\nThe uploaded PDF could not be parsed automatically."
                )

    return content


def get_groq_client():
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key or api_key.startswith("your_"):
        return None, "Groq API key is not configured. Add your key to the .env file and restart the backend."
    return Groq(api_key=api_key), None


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.post("/api/chat")
def chat():
    import json
    if request.content_type and "multipart/form-data" in request.content_type:
        message = (request.form.get("message") or "").strip()
        history_json = request.form.get("history") or "[]"
        uploaded_files = request.files.getlist("files")
    else:
        payload = request.get_json(silent=True) or {}
        message = (payload.get("message") or "").strip()
        history_json = payload.get("history") or "[]"
        uploaded_files = []

    try:
        history = json.loads(history_json)
    except Exception:
        history = []

    if not message and not uploaded_files:
        return jsonify({"reply": "Please enter a message or attach an image/PDF."}), 400

    client, err = get_groq_client()
    if err:
        return jsonify({"reply": err}), 500

    try:
        messages = [{"role": "system", "content": "You are a helpful assistant that can analyze text and PDF documents."}]
        for msg in history:
            role = "assistant" if msg.get("sender") == "bot" else "user"
            text = msg.get("text")
            if text:
                messages.append({"role": role, "content": text})
        
        messages.append({"role": "user", "content": build_request_content(message, uploaded_files)})

        completion = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=messages,
            temperature=0.7,
            max_tokens=500,
        )
        reply = completion.choices[0].message.content
        return jsonify({"reply": reply})
    except Exception as exc:
        return jsonify({"reply": f"Sorry, I could not reach Groq right now: {exc}"}), 500


@app.post("/api/resume/analyze")
def resume_analyze():
    """Accepts a resume PDF and returns a structured AI analysis."""
    resume_file = request.files.get("resume")
    if not resume_file:
        return jsonify({"error": "No resume file provided."}), 400

    file_bytes = resume_file.read()
    resume_text = extract_pdf_text(file_bytes)
    if not resume_text:
        return jsonify({"error": "Could not extract text from the PDF. Please ensure it is a text-based PDF."}), 422

    client, err = get_groq_client()
    if err:
        return jsonify({"error": err}), 500

    system_prompt = """You are an expert career coach and resume reviewer with 15+ years of experience helping candidates land jobs at top companies.

Analyze the provided resume and return a well-structured Markdown report using EXACTLY this format:

## 📊 Overall Assessment
A 2-3 sentence executive summary of the resume quality.

## ✅ Strengths
- List 4-6 concrete strengths with brief explanations

## ⚠️ Areas for Improvement
- List 4-6 specific weaknesses or gaps

## 💡 Actionable Suggestions
- List 5-7 specific, actionable recommendations to improve the resume

## 🎯 Best-Fit Roles
List 3-5 job titles this resume is currently best suited for.

Be honest, specific, and constructive. Reference actual content from the resume."""

    try:
        completion = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Please analyze this resume:\n\n{resume_text}"},
            ],
            temperature=0.5,
            max_tokens=1200,
        )
        analysis = completion.choices[0].message.content
        return jsonify({"analysis": analysis})
    except Exception as exc:
        return jsonify({"error": f"Sorry, I could not reach Groq right now: {exc}"}), 500


@app.post("/api/resume/match")
def resume_match():
    """Accepts a resume PDF + job description text and returns a match analysis."""
    resume_file = request.files.get("resume")
    job_description = (request.form.get("job_description") or "").strip()

    if not resume_file:
        return jsonify({"error": "No resume file provided."}), 400
    if not job_description:
        return jsonify({"error": "No job description provided."}), 400

    file_bytes = resume_file.read()
    resume_text = extract_pdf_text(file_bytes)
    if not resume_text:
        return jsonify({"error": "Could not extract text from the PDF."}), 422

    client, err = get_groq_client()
    if err:
        return jsonify({"error": err}), 500

    system_prompt = """You are an expert ATS (Applicant Tracking System) analyst and career coach.

Compare the provided resume against the job description and return a structured Markdown report using EXACTLY this format:

## 🎯 Match Score: [X]%
Replace [X] with a number from 0 to 100 based on how well the resume fits the job.

## ✅ Matched Skills & Keywords
- List skills/keywords from the JD that ARE present in the resume

## ❌ Missing Skills & Keywords
- List important skills/keywords from the JD that are MISSING from the resume

## 📝 Experience Alignment
A brief paragraph on how well the candidate's experience aligns with the role requirements.

## 🚀 How to Improve Your Application
- List 4-6 specific actions the candidate should take to improve their chances (e.g., add specific keywords, highlight certain projects, tailor summary)

Be precise and base everything strictly on the content of both documents."""

    try:
        completion = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"RESUME:\n{resume_text}\n\n---\n\nJOB DESCRIPTION:\n{job_description}"},
            ],
            temperature=0.4,
            max_tokens=1400,
        )
        result = completion.choices[0].message.content
        return jsonify({"result": result})
    except Exception as exc:
        return jsonify({"error": f"Sorry, I could not reach Groq right now: {exc}"}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(debug=True, host="0.0.0.0", port=port)
