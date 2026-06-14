# AI Resume Analyzer

A Flask web application that uses Claude AI to analyze resumes, provide ATS scores, identify skill gaps, and offer expert improvement suggestions.

## Tech Stack

- **Backend:** Flask (Python)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **AI:** Anthropic Claude (claude-sonnet-4-6)
- **PDF Parsing:** PyPDF2
- **DOCX Parsing:** python-docx

## Features

- 📄 Upload PDF or DOCX resumes (drag & drop or browse)
- 🎯 ATS Score out of 100 with animated circular gauge
- 📊 Score breakdown (Formatting, Keywords, Experience, Completeness)
- ✅ Identified strengths
- 🔍 Missing skills detection
- 💡 Actionable improvement suggestions
- 🤖 Full AI expert review
- 💼 Best-fit job role recommendations
- 📱 Fully mobile responsive

## Setup & Installation

### 1. Prerequisites

- Python 3.8 or higher
- An Anthropic API key (get one at https://console.anthropic.com)

### 2. Create a virtual environment

```bash
python -m venv venv

# On macOS/Linux:
source venv/bin/activate

# On Windows:
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Set your Anthropic API key

**On macOS/Linux:**
```bash
export ANTHROPIC_API_KEY="your-api-key-here"
```

**On Windows (Command Prompt):**
```cmd
set ANTHROPIC_API_KEY=your-api-key-here
```

**On Windows (PowerShell):**
```powershell
$env:ANTHROPIC_API_KEY="your-api-key-here"
```

Alternatively, create a `.env` file in the project root:
```
ANTHROPIC_API_KEY=your-api-key-here
```

### 5. Run the application

```bash
python app.py
```

### 6. Open in your browser

Navigate to: **http://localhost:5000**

## Project Structure

```
resume_analyzer/
├── app.py                  # Flask backend
├── requirements.txt        # Python dependencies
├── README.md
├── templates/
│   └── index.html          # Main HTML page
└── static/
    ├── css/
    │   └── style.css       # All styles
    └── js/
        └── main.js         # Frontend logic
```

## Usage

1. Open the app in your browser
2. Click "Analyze Resume" or scroll to the upload section
3. Drag & drop your resume, or click "Browse Files"
4. Supports `.pdf` and `.docx` formats (max 10MB)
5. Click "Analyze My Resume"
6. View your detailed AI analysis!

## Notes

- The app uses `claude-sonnet-4-6` for analysis
- Analysis typically takes 5–15 seconds
- Results include ATS score, breakdown, strengths, missing skills, suggestions, AI review, and job role recommendations
