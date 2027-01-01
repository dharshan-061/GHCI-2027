# Tamil Study Companion

Paste an English textbook passage and get a Tamil explanation, key terms in English, a worked example and a quiz.

## Run it

1. Install Python 3.9 or newer.
2. Create a Gemini API key in Google AI Studio.
3. In this folder:

   Windows (PowerShell):

       $env:GEMINI_API_KEY="your-key"
       python server.py

   Mac or Linux:

       GEMINI_API_KEY="your-key" python3 server.py

4. Open http://localhost:8000

"Try a sample" works without a key. To use another model, set `GEMINI_MODEL`.

## Files

| File | Purpose |
|---|---|
| index.html | Page |
| style.css | Design |
| app.js | Read-aloud, quiz, saved lessons |
| sw.js | Offline opening |
| server.py | Checks input, holds the key, calls Gemini, checks the reply |

## Limits

- Runs on your own computer only. Public hosting needs HTTPS, authentication and rate limits.
- Passages go to Google, and free-tier data may be used to improve its products. Do not paste personal details.
- AI output can be wrong. Check it against your textbook.
