require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Config
const OFFICIAL_EMAIL = process.env.OFFICIAL_EMAIL || 'your.name@chitkara.edu.in';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const MAX_ARRAY_LENGTH = 100;
const MAX_FIBONACCI = 1000;
const MAX_AI_QUESTION_LENGTH = 500;

// Middleware
app.use(express.json({ limit: '10kb' }));
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json');
  next();
});

// --- Helper functions ---

function isPrime(n) {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  const sqrt = Math.floor(Math.sqrt(n));
  for (let i = 3; i <= sqrt; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function lcmTwo(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

function fibonacci(n) {
  if (n <= 0) return [];
  const result = [0];
  if (n === 1) return result;
  result.push(1);
  for (let i = 2; i < n; i++) {
    result.push(result[i - 1] + result[i - 2]);
  }
  return result;
}

function getPrimesFromArray(arr) {
  return arr.filter((n) => isPrime(n));
}

function getLCM(arr) {
  if (arr.length === 0) return 0;
  let result = Math.abs(arr[0]);
  for (let i = 1; i < arr.length; i++) {
    result = lcmTwo(result, arr[i]);
  }
  return Math.floor(result);
}

function getHCF(arr) {
  if (arr.length === 0) return 0;
  let result = Math.abs(arr[0]);
  for (let i = 1; i < arr.length; i++) {
    result = gcd(result, arr[i]);
  }
  return result;
}

function extractSingleWord(text) {
  if (!text || typeof text !== 'string') return '';
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter((w) => w.length > 0);
  return words.length > 0 ? words[0] : trimmed;
}

function validateIntegerArray(arr, key) {
  if (!Array.isArray(arr)) return { valid: false, error: `"${key}" must be an array` };
  if (arr.length === 0) return { valid: false, error: `"${key}" array cannot be empty` };
  if (arr.length > MAX_ARRAY_LENGTH) return { valid: false, error: `"${key}" array too long` };
  for (let i = 0; i < arr.length; i++) {
    const n = arr[i];
    if (typeof n !== 'number' || !Number.isInteger(n) || !Number.isFinite(n)) {
      return { valid: false, error: `"${key}" must contain only integers` };
    }
  }
  return { valid: true };
}

// --- Routes ---

app.get('/health', (req, res) => {
  res.status(200).json({
    is_success: true,
    official_email: OFFICIAL_EMAIL
  });
});

app.post('/bfhl', async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object') {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Request body must be a valid JSON object'
      });
    }

    const keys = Object.keys(body).filter((k) => body[k] !== undefined && body[k] !== null);
    const validKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
    const presentKeys = keys.filter((k) => validKeys.includes(k));

    if (presentKeys.length === 0) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Request must contain exactly one of: fibonacci, prime, lcm, hcf, AI'
      });
    }
    if (presentKeys.length > 1) {
      return res.status(400).json({
        is_success: false,
        official_email: OFFICIAL_EMAIL,
        error: 'Request must contain exactly one key: fibonacci, prime, lcm, hcf, or AI'
      });
    }

    const key = presentKeys[0];

    // Handle each key
    if (key === 'fibonacci') {
      const val = body.fibonacci;
      if (typeof val !== 'number' || !Number.isInteger(val) || !Number.isFinite(val)) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'fibonacci must be a finite integer'
        });
      }
      if (val < 1 || val > MAX_FIBONACCI) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: `fibonacci must be between 1 and ${MAX_FIBONACCI}`
        });
      }
      const data = fibonacci(val);
      return res.status(200).json({ is_success: true, official_email: OFFICIAL_EMAIL, data });
    }

    if (key === 'prime') {
      const validation = validateIntegerArray(body.prime, 'prime');
      if (!validation.valid) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: validation.error
        });
      }
      const data = getPrimesFromArray(body.prime);
      return res.status(200).json({ is_success: true, official_email: OFFICIAL_EMAIL, data });
    }

    if (key === 'lcm') {
      const validation = validateIntegerArray(body.lcm, 'lcm');
      if (!validation.valid) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: validation.error
        });
      }
      const data = getLCM(body.lcm);
      return res.status(200).json({ is_success: true, official_email: OFFICIAL_EMAIL, data });
    }

    if (key === 'hcf') {
      const validation = validateIntegerArray(body.hcf, 'hcf');
      if (!validation.valid) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: validation.error
        });
      }
      const data = getHCF(body.hcf);
      return res.status(200).json({ is_success: true, official_email: OFFICIAL_EMAIL, data });
    }

    if (key === 'AI') {
      const question = body.AI;
      if (typeof question !== 'string') {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'AI must be a string (question)'
        });
      }
      const sanitized = String(question).trim();
      if (sanitized.length === 0) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'AI question cannot be empty'
        });
      }
      if (sanitized.length > MAX_AI_QUESTION_LENGTH) {
        return res.status(400).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: `AI question length must not exceed ${MAX_AI_QUESTION_LENGTH} characters`
        });
      }
      if (!GEMINI_API_KEY) {
        return res.status(503).json({
          is_success: false,
          official_email: OFFICIAL_EMAIL,
          error: 'AI service not configured. Set GEMINI_API_KEY.'
        });
      }
      const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `Answer the following question with exactly one word. No explanation, just the single-word answer.\n\nQuestion: ${sanitized}`;
      const result = await model.generateContent(prompt);
      const text = result.response?.text?.()?.trim() || '';
      const data = extractSingleWord(text) || text || 'Unknown';
      return res.status(200).json({ is_success: true, official_email: OFFICIAL_EMAIL, data });
    }

    // Fallback (should not reach)
    return res.status(400).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: 'Invalid key'
    });
  } catch (err) {
    console.error('POST /bfhl error:', err);
    return res.status(500).json({
      is_success: false,
      official_email: OFFICIAL_EMAIL,
      error: 'Internal server error'
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: 'Not Found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    is_success: false,
    official_email: OFFICIAL_EMAIL,
    error: 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
