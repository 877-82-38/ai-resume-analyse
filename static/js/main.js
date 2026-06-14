/* ─── State ─────────────────────────────────────────────── */
let selectedFile = null;

/* ─── Scroll ────────────────────────────────────────────── */
function scrollToUpload() {
    document.getElementById('upload-section').scrollIntoView({ behavior: 'smooth' });
}

/* ─── Drag & Drop ───────────────────────────────────────── */
const dropZone = document.getElementById('drop-zone');

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
});

dropZone.addEventListener('click', () => {
    document.getElementById('file-input').click();
});

document.getElementById('file-input').addEventListener('change', (e) => {
    if (e.target.files[0]) handleFileSelect(e.target.files[0]);
});

/* ─── File Handling ─────────────────────────────────────── */
function handleFileSelect(file) {
    hideError();

    const allowedTypes = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const allowedExts = ['.pdf', '.docx'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();

    if (!allowedExts.includes(ext)) {
        showError('Please upload a PDF or DOCX file only.');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showError('File size must be under 10MB.');
        return;
    }

    selectedFile = file;
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-size').textContent = formatFileSize(file.size);
    document.getElementById('drop-zone').style.display = 'none';
    document.getElementById('file-preview').style.display = 'block';
}

function removeFile() {
    selectedFile = null;
    document.getElementById('file-input').value = '';
    document.getElementById('drop-zone').style.display = 'block';
    document.getElementById('file-preview').style.display = 'none';
    hideError();
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

/* ─── Error Display ─────────────────────────────────────── */
function showError(message) {
    const el = document.getElementById('error-message');
    document.getElementById('error-text').textContent = message;
    el.style.display = 'flex';
}

function hideError() {
    document.getElementById('error-message').style.display = 'none';
}

/* ─── Loading Steps ─────────────────────────────────────── */
function animateLoadingSteps() {
    const steps = ['step-1', 'step-2', 'step-3'];
    let idx = 0;

    // Reset
    steps.forEach(id => document.getElementById(id).classList.remove('active'));
    document.getElementById('step-1').classList.add('active');

    const interval = setInterval(() => {
        idx++;
        if (idx < steps.length) {
            document.getElementById(steps[idx]).classList.add('active');
        } else {
            clearInterval(interval);
        }
    }, 1200);

    return interval;
}

/* ─── Analyze Resume ────────────────────────────────────── */
async function analyzeResume() {
    if (!selectedFile) {
        showError('Please select a file first.');
        return;
    }

    hideError();
    document.getElementById('loading-overlay').style.display = 'flex';
    document.getElementById('results-section').style.display = 'none';

    const stepInterval = animateLoadingSteps();

    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
        const response = await fetch('/analyze', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();
        clearInterval(stepInterval);

        if (!response.ok || !result.success) {
            throw new Error(result.error || 'Analysis failed. Please try again.');
        }

        displayResults(result.data);

    } catch (error) {
        clearInterval(stepInterval);
        document.getElementById('loading-overlay').style.display = 'none';
        showError(error.message || 'Something went wrong. Please try again.');
    }
}

/* ─── Display Results ───────────────────────────────────── */
function displayResults(data) {
    document.getElementById('loading-overlay').style.display = 'none';
    document.getElementById('upload-section').style.display = 'none';
    document.getElementById('results-section').style.display = 'block';

    document.getElementById('results-section').scrollIntoView({ behavior: 'smooth' });

    // Animate score
    animateScore(data.ats_score);

    // Score grade
    const grade = getGrade(data.ats_score);
    const gradeEl = document.getElementById('score-grade');
    gradeEl.textContent = grade.label;
    gradeEl.style.background = grade.bg;
    gradeEl.style.color = grade.color;

    // Score breakdown
    const breakdownEl = document.getElementById('breakdown-list');
    breakdownEl.innerHTML = '';
    if (data.score_breakdown) {
        const labels = {
            formatting: 'Formatting',
            keywords: 'Keywords',
            experience: 'Experience',
            completeness: 'Completeness'
        };
        Object.entries(data.score_breakdown).forEach(([key, val]) => {
            const pct = Math.round((val / 25) * 100);
            breakdownEl.innerHTML += `
                <div class="breakdown-item">
                    <div class="breakdown-header">
                        <span>${labels[key] || key}</span>
                        <span>${val}/25</span>
                    </div>
                    <div class="breakdown-bar">
                        <div class="breakdown-fill" data-width="${pct}%"></div>
                    </div>
                </div>`;
        });
        // Animate bars after render
        setTimeout(() => {
            document.querySelectorAll('.breakdown-fill').forEach(el => {
                el.style.width = el.dataset.width;
            });
        }, 200);
    }

    // Best fit jobs
    const jobsEl = document.getElementById('jobs-list');
    jobsEl.innerHTML = (data.job_titles || []).map(j =>
        `<div class="job-item">${escapeHtml(j)}</div>`
    ).join('');

    // Strengths
    const strengthsEl = document.getElementById('strengths-list');
    strengthsEl.innerHTML = (data.strengths || []).map(s =>
        `<li>${escapeHtml(s)}</li>`
    ).join('');

    // Missing skills
    const skillsEl = document.getElementById('skills-list');
    skillsEl.innerHTML = (data.missing_skills || []).map(s =>
        `<span class="skill-tag">${escapeHtml(s)}</span>`
    ).join('');

    // Suggestions
    const suggestionsEl = document.getElementById('suggestions-list');
    suggestionsEl.innerHTML = (data.suggestions || []).map((s, i) =>
        `<li><span class="suggestion-num">${i + 1}</span>${escapeHtml(s)}</li>`
    ).join('');

    // AI Review
    const reviewEl = document.getElementById('ai-review-text');
    const paragraphs = (data.ai_review || '').split('\n\n').filter(p => p.trim());
    reviewEl.innerHTML = paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('') ||
        `<p>${escapeHtml(data.ai_review || '')}</p>`;
}

/* ─── Score Animation ───────────────────────────────────── */
function animateScore(target) {
    const numEl = document.getElementById('score-number');
    const fillEl = document.getElementById('score-fill');
    const circumference = 339; // 2 * π * 54

    let current = 0;
    const duration = 1400;
    const start = performance.now();

    function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic

        current = Math.round(eased * target);
        numEl.textContent = current;

        const offset = circumference - (eased * target / 100) * circumference;
        fillEl.style.strokeDashoffset = offset;

        // Color by score
        if (target >= 80) fillEl.style.stroke = '#16a34a';
        else if (target >= 60) fillEl.style.stroke = '#2563eb';
        else if (target >= 40) fillEl.style.stroke = '#ea580c';
        else fillEl.style.stroke = '#dc2626';

        if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
}

function getGrade(score) {
    if (score >= 85) return { label: 'Excellent', bg: '#dcfce7', color: '#16a34a' };
    if (score >= 70) return { label: 'Good',      bg: '#dbeafe', color: '#2563eb' };
    if (score >= 55) return { label: 'Fair',      bg: '#ffedd5', color: '#ea580c' };
    return                  { label: 'Needs Work', bg: '#fee2e2', color: '#dc2626' };
}

/* ─── Reset ─────────────────────────────────────────────── */
function resetAnalysis() {
    selectedFile = null;
    document.getElementById('file-input').value = '';
    document.getElementById('drop-zone').style.display = 'block';
    document.getElementById('file-preview').style.display = 'none';
    document.getElementById('results-section').style.display = 'none';
    document.getElementById('upload-section').style.display = 'block';
    hideError();

    // Reset score
    document.getElementById('score-number').textContent = '0';
    document.getElementById('score-fill').style.strokeDashoffset = 339;
    document.getElementById('score-grade').textContent = '—';
    document.getElementById('score-grade').style.background = '';
    document.getElementById('score-grade').style.color = '';

    document.getElementById('upload-section').scrollIntoView({ behavior: 'smooth' });
}

/* ─── Utilities ─────────────────────────────────────────── */
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
