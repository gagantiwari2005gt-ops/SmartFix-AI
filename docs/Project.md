# SmartFix AI | Capstone notes

## Objective

Help a customer find a relevant device guide, verify a source and record whether the suggestion helped. The same problem can require entirely different instructions on different products.

## Architecture

React + TypeScript (Vite build, plain CSS) communicates with FastAPI on the same local origin. SQLite stores users, opaque sessions, devices, bookmarks, documents, page chunks and questions. The first account administers this local library. Passwords use salted scrypt. Sessions expire after one day. No default password is distributed.

Admin registration of a model creates a row in devices. Brand and category are fields on that row. One device has many documents. Each PDF is split per page into overlapping character windows of up to 1,100 characters. A digest detects duplicate uploads per device. Extracted text is stored instead of the original file. Only selected device documents reach the ranker.

For each question the server expands common English, Hindi and Hinglish keywords, filters some error code patterns, scores overlapping terms by inverse document frequency and returns up to three results. Short follow-ups may include the previous device question. This is lexical retrieval, with no embedding download or FAISS dependency. It can miss paraphrases or match common terms, especially in a large manual. A match does not prove that a fault was diagnosed.

When enabled, unmatched questions can receive uncited general advice. Gemini receives the question and selected excerpts. The app checks returned source indices, displays citations from the database and falls back to source text on errors. A valid source number does not guarantee a correct claim. The offline path displays authored guide steps or PDF excerpts, with no simulated chat model. Risk keywords trigger a service warning. This filter is incomplete.

## Demo and viva

1. Show Samsung battery support in Hinglish, then switch to Apple. Explain that model filtering prevents cross-brand instructions.
2. Add the fictional practice speaker, upload its PDF and show E17 versus E18. Open the cited page excerpt.
3. Mark a step, submit feedback and check the admin counts. Demonstrate saved devices and dark mode.
4. Explain RAG as searching for relevant text before asking a model to write an answer. Retrieval is local. Generation needs a configured provider.
5. Explain future work such as semantic retrieval, document review workflow, MySQL migrations and production authentication. This release is for localhost, with no public deployment or shared online backend.

## Coverage and verification

The starter library includes 13 short guides across 11 brands. Each has its manufacturer link in backend/guides.py and on the answer card. Coverage is limited to the topic on each card. V4 includes optional nearby listings and external maps. Results are unverified. Brand matching uses typed text. See README for details.

Seven automated tests cover account access, chat isolation, document indexing, a two-page PDF example, mismatched codes, deletion, 30 short topic probes, mocked Gemini response validation and optional local OCR. These are functional checks, not a measured diagnostic accuracy rate. Live Gemini, microphone hardware and Windows setup must be verified on the target laptop. No production security audit has been performed.
