from flask import Flask, request, jsonify, render_template
import os
import json
import PyPDF2
import docx
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv()

# Flask app
app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024  # 10MB

# Gemini Client
client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

# Allowed file types
ALLOWED_EXTENSIONS = {"pdf", "docx"}


def allowed_file(filename):
    return (
        "." in filename and
        filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def extract_text_from_pdf(file):
    try:
        reader = PyPDF2.PdfReader(file)

        text = ""

        for page in reader.pages:
            page_text = page.extract_text()

            if page_text:
                text += page_text + "\n"

        return text.strip()

    except Exception as e:
        raise ValueError(f"PDF parsing failed: {str(e)}")


def extract_text_from_docx(file):
    try:
        document = docx.Document(file)

        text = "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
            if paragraph.text.strip()
        )

        return text.strip()

    except Exception as e:
        raise ValueError(f"DOCX parsing failed: {str(e)}")


def analyze_resume_with_gemini(resume_text):

    prompt = f"""
You are an expert ATS Resume Analyzer.

Analyze the following resume and return ONLY valid JSON.

Resume:

{resume_text}

Return this exact JSON structure:

{{
  "ats_score": 0,
  "score_breakdown": {{
    "formatting": 0,
    "keywords": 0,
    "experience": 0,
    "completeness": 0
  }},
  "strengths": [],
  "missing_skills": [],
  "suggestions": [],
  "ai_review": "",
  "job_titles": []
}}

Rules:
- Return JSON only
- No markdown
- No explanation
- ATS score between 0 and 100
- Minimum 3 strengths
- Minimum 5 missing skills
- Minimum 4 suggestions
- Minimum 3 job titles
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )

    response_text = response.text.strip()

    # Remove markdown wrappers if Gemini adds them
    response_text = response_text.replace("```json", "")
    response_text = response_text.replace("```", "")
    response_text = response_text.strip()

    return json.loads(response_text)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():

    if "resume" not in request.files:
        return jsonify({
            "success": False,
            "error": "No file uploaded"
        }), 400

    file = request.files["resume"]

    if file.filename == "":
        return jsonify({
            "success": False,
            "error": "No file selected"
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "success": False,
            "error": "Only PDF and DOCX files are allowed"
        }), 400

    try:

        extension = file.filename.rsplit(".", 1)[1].lower()

        if extension == "pdf":
            resume_text = extract_text_from_pdf(file)

        elif extension == "docx":
            resume_text = extract_text_from_docx(file)

        else:
            return jsonify({
                "success": False,
                "error": "Unsupported file type"
            }), 400

        if len(resume_text.strip()) < 50:
            return jsonify({
                "success": False,
                "error": "Not enough readable text found"
            }), 400

        result = analyze_resume_with_gemini(resume_text)

        return jsonify({
            "success": True,
            "data": result
        })

    except json.JSONDecodeError:
        return jsonify({
            "success": False,
            "error": "Failed to parse Gemini JSON response"
        }), 500

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Analysis failed: {str(e)}"
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)