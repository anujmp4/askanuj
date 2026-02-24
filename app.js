const STORAGE_KEY = 'ask-anuj-questions';
const TABLE_NAME = 'questions';

const form = document.getElementById('ask-form');
const messageInput = document.getElementById('message');
const categorySelect = document.getElementById('category');
const charNum = document.getElementById('char-num');
const questionsList = document.getElementById('questions-list');
const statusEl = document.getElementById('status-msg');

function showStatus(msg, type) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.className = 'status-msg ' + (type || 'info');
  statusEl.style.display = 'block';
}
function clearStatus() {
  if (statusEl) { statusEl.textContent = ''; statusEl.className = 'status-msg'; statusEl.style.display = 'none'; }
}

const { createClient } = window.supabase || {};
let db = null;
if (window.ASK_ANUJ_CONFIG?.supabaseUrl && window.ASK_ANUJ_CONFIG?.supabaseAnonKey && typeof createClient === 'function') {
  db = createClient(
    window.ASK_ANUJ_CONFIG.supabaseUrl,
    window.ASK_ANUJ_CONFIG.supabaseAnonKey
  );
}

function getCategoryLabel(value) {
  const opt = categorySelect.querySelector(`option[value="${value}"]`);
  return opt ? opt.textContent : value;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function renderQuestions(questions) {
  if (!questions || questions.length === 0) {
    questionsList.innerHTML = `
      <div class="empty-feed">
        No chaos yet. Be the first to ask Anuj something. (Maybe his credit card PIN?)
      </div>
    `;
    return;
  }
  const sorted = [...questions].sort((a, b) => (b.created_at || b.timestamp) - (a.created_at || a.timestamp));
  questionsList.innerHTML = sorted
    .map((q) => {
      const ts = q.created_at || q.timestamp;
      const time = ts ? new Date(ts).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }) : '—';
      return `
        <article class="question-card">
          <div class="question-category">${escapeHtml(getCategoryLabel(q.category))}</div>
          <p class="question-text">${escapeHtml(q.message)}</p>
          <div class="question-time">${escapeHtml(time)}</div>
        </article>
      `;
    })
    .join('');
}

async function loadQuestions() {
  clearStatus();
  if (db) {
    try {
      const { data, error } = await db
        .from(TABLE_NAME)
        .select('id, message, category, created_at')
        .order('created_at', { ascending: false });
      if (!error) {
        renderQuestions(data || []);
        return;
      }
      showStatus('Supabase: ' + (error.message || 'couldn\'t load').replace(/^Supabase: Supabase: /, '') + ' — using local only. Run the SQL in setup.html if you want cloud sync.', 'error');
    } catch (e) {
      showStatus('Supabase failed to load — using local only. Run the SQL in setup.html and use the anon key from Settings → API.', 'error');
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const questions = raw ? JSON.parse(raw) : [];
    renderQuestions(questions);
  } catch {
    renderQuestions([]);
  }
}

async function submitQuestion(message, category) {
  if (db) {
    try {
      const { error } = await db.from(TABLE_NAME).insert({
        message: message.trim(),
        category,
      });
      if (!error) {
        clearStatus();
        await loadQuestions();
        return true;
      }
      const errMsg = [error.message, error.details, error.hint].filter(Boolean).join(' — ');
      console.error('Supabase insert error:', error);
      showStatus('Supabase: ' + (errMsg || error.code || 'unknown') + ' Saved locally.', 'error');
    } catch (e) {
      console.error('Supabase insert exception:', e);
      showStatus('Supabase: ' + (e.message || String(e)) + ' Saved locally.', 'error');
    }
  }
  const questions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  questions.push({ message: message.trim(), category, timestamp: Date.now() });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
  renderQuestions(questions);
  return true;
}

function setSubmitting(loading) {
  const btn = form.querySelector('.submit-btn');
  btn.disabled = loading;
  btn.textContent = loading ? 'SENDING...' : 'SEND IT 🚀';
}

messageInput.addEventListener('input', () => {
  charNum.textContent = messageInput.value.length;
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const message = messageInput.value.trim();
  const category = categorySelect.value;
  if (!message || !category) return;

  setSubmitting(true);
  await submitQuestion(message, category);
  setSubmitting(false);

  messageInput.value = '';
  categorySelect.value = '';
  charNum.textContent = '0';
});

// init
charNum.textContent = messageInput.value.length;
loadQuestions();
