# BFHL REST APIs

Two REST APIs: **POST /bfhl** and **GET /health**.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables** (create `.env` or set in host):
   ```env
   OFFICIAL_EMAIL=your.name@chitkara.edu.in
   GEMINI_API_KEY=your_gemini_api_key
   ```

3. **Get Google Gemini API Key:**
   - Visit [https://aistudio.google.com](https://aistudio.google.com)
   - Sign in with Google
   - Click "Get API Key" → Create API key in project
   - Copy the key into `GEMINI_API_KEY`

4. **Run the server:**
   ```bash
   npm start
   ```
   Server runs on `http://localhost:3000` (or `PORT` env variable).

## API Endpoints

### GET /health

**Response (200):**
```json
{
  "is_success": true,
  "official_email": "your.name@chitkara.edu.in"
}
```

### POST /bfhl

Request body must contain **exactly one** of: `fibonacci`, `prime`, `lcm`, `hcf`, `AI`.

| Key        | Input Type | Output                     |
|------------|------------|----------------------------|
| fibonacci  | Integer    | Fibonacci series array     |
| prime      | Integer[]  | Prime numbers from array   |
| lcm        | Integer[]  | LCM value                  |
| hcf        | Integer[]  | HCF value                  |
| AI         | String     | Single-word AI response    |

**Examples:**

```bash
# Fibonacci
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"fibonacci": 7}'
# → {"is_success": true, "official_email": "...", "data": [0,1,1,2,3,5,8]}

# Prime
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"prime": [2,4,7,9,11]}'
# → {"is_success": true, "official_email": "...", "data": [2,7,11]}

# LCM
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"lcm": [12,18,24]}'
# → {"is_success": true, "official_email": "...", "data": 72}

# HCF
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"hcf": [24,36,60]}'
# → {"is_success": true, "official_email": "...", "data": 12}

# AI
curl -X POST http://localhost:3000/bfhl -H "Content-Type: application/json" -d '{"AI": "What is the capital city of Maharashtra?"}'
# → {"is_success": true, "official_email": "...", "data": "Mumbai"}
```

## Error Response Structure

All errors return `is_success: false` with an `error` field:

```json
{
  "is_success": false,
  "official_email": "your.name@chitkara.edu.in",
  "error": "Error message"
}
```

## HTTP Status Codes

- **200** – Success
- **400** – Bad Request (invalid input, wrong structure)
- **404** – Not Found (invalid path)
- **500** – Internal Server Error
- **503** – Service Unavailable (e.g. AI key not configured)
