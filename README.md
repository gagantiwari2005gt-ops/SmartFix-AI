# SmartFix AI • SIC 2.0-17

A local, editable B.Tech capstone for multi-brand product support. Independent student project. No manufacturer affiliation.


## V4 quick start for existing users

1. Stop the old SmartFix terminal with Ctrl+C. If asked to end the batch job, enter Y.
2. Extract this ZIP into a new folder. Keep the old folder as a backup.
3. Copy only the file named .env (type ENV File) from the old Start folder to the new Start folder. Never share that file. Do not copy .venv or personal data.
4. Run Start once. On the same Windows profile the default database and login are shared with the previous version. Keep only one server running. Back up the database before testing if needed.

## V4 features

- Leave Auto-detect device on. Try “My realme phone is charging slowly”, “Samsung TV no sound” or “iPhone battery drain”. The label previews the match before sending. Selection is based on registered names, categories and aliases, not a hardware scan. For ambiguous results choose the device manually. Admin can register missing models.
- Check damage photo is visible with an empty question. Select the device, enable Gemini, then choose a cropped JPG, PNG or WebP under 5 MB and 16 MP. A confirmation appears before upload. The server re-encodes the image and sends it and the device description to Google. Only the classification and fixed advice are saved locally. No confidence score or physical diagnosis is implied. The separate camera icon reads error text.
- Nearby service offers a city or PIN search in Google Maps. Use my location requests browser permission and sends coordinates rounded to three decimals to the public Overpass endpoint. Listings within 10 km are filtered by English shop names or brand and ranked by brand and approximate straight-line distance. Listings can be incomplete or incorrect. Verify with the manufacturer. OpenStreetMap data is under ODbL. https://www.openstreetmap.org/copyright
- Open Repair estimate under a response. On realme phones, select a service for the India out-of-warranty labour schedule. Source https://www.realme.com/in/support/kw/doc/2108053?queryId= . Prices may change. For other brands enter a quote. Enter parts and extra fees, including tax, where applicable. A subtotal is not a diagnosis. Estimate inputs are temporary. Keep the estimate open when exporting.
- Download PDF creates a rendered A4 report locally. Review questions and sources before sharing. The PDF uses page images for mixed-script text and cannot be indexed as a text manual.
- V4 retains the existing layout and previous single follow-up behaviour. No new conversation memory was added.

## Windows 11 par pehli baar

1. ZIP par right-click → Extract All. Short local path choose karo, jaise C:\Projects. Purane SmartFix-AI folder ke upar extract mat karo.
2. Extracted SmartFix-AI folder mein Start.bat double-click karo. Python 3.12 or 3.13 (64-bit) aur first setup par internet chahiye. Launcher .venv banata hai aur requirements.txt se pip packages install karta hai. Website pehle se built hai.
3. Black window open rakho. Browser na khule toh http://127.0.0.1:8765 kholo. Stop ke liye Ctrl+C.
4. Apna local account banao. Test ke liye pawan@example.com jaisa address chalega. Unique 10+ character password rakho. First account admin hai. Email verification ya password recovery nahi hai.
5. Galaxy phones select karke Hinglish choose karo. “Battery jaldi khatam hoti hai” bhejo. Steps tick karo, source kholo aur Solved select karo. History mein result dekho.

## PDF demo in two minutes

- Admin → Add a model. Enter DemoLab, Audio, Practice One. Select Add model.
- Manual library mein product_manuals/Practice-Speaker.pdf choose karo. Index PDF dabao.
- Ask about this model → E17. PDF page 2 milna chahiye. “Bluetooth pairing” page 1 par hai. Gemini off ho toh E18 se no match aana chahiye.
- This speaker is fictional. Use only for testing. For real devices, confirm the model and region against an authorized, trusted manufacturer PDF. Never apply a demo answer to a real product.
- To try your phone, pick realme → Narzo 30 Pro under Admin and add its manual. That model starts empty. For general battery help choose the realme phones guide instead.
- Admin can add any brand and category by typing them, including brands outside the suggestions. Remove old PDFs and index replacements. Removal stops new retrieval. Existing history may retain excerpts. Delete questions separately.
- Only text PDFs up to 12 MB and 500 pages are supported. Convert scanned pages to searchable text before uploading. PDF numbers count from the first physical page.
- My devices → bookmark saves favourites. The sidebar menu opens on small screens. Interface labels are English. Starter answers have English, Hindi and Hinglish variants. Offline PDF results keep their original language.

## Optional AI and images

Guide search works without any key. To enable generative answers use a personal Gemini key from https://aistudio.google.com/apikey if available to you. Review provider pricing and privacy settings first. Your account can have usage limits or charges.

1. In VS Code open the extracted folder. Copy .env.example to .env in the project root.
2. Set GEMINI_API_KEY locally. Change GEMINI_MODEL if your account needs another model supporting generateContent and images. Restart the server.
3. Select Gemini on the question screen to opt in. Questions, device details, limited follow-up context and matching excerpts go to Google. Image transcription in cloud mode sends the image after confirmation. Preview the text, correct it and send the question. No image files are stored by this app.
4. Without Gemini, the camera requires the optional Tesseract executable with English data on PATH. Restart after installing it. Use a clear cropped PNG, JPG or WebP under 5 MB. The OCR camera reads visible error text only. It cannot diagnose hardware from appearance.
5. Voice input and read-aloud use browser features. Recognition may use an external service. Microphone permission and language voices depend on your browser. Type if unavailable.

Never share .env, credentials, private manuals or screenshots with personal data. Only use trusted PDFs. All accounts on this installation share the manual library and can use its configured Gemini quota. Review generated advice against its citations. Stop using the assistant for hazardous faults and contact authorized service.

## Sharing and editing

Send the original ZIP to your friend using Drive or another private channel. They extract, run Start.bat and set up their own local account. Your localhost URL only works on your PC. The SQLite file is in %USERPROFILE%\.smartfix-ai\local.sqlite outside the project. Do not share it. It stores text, questions and answers locally without database encryption. Back it up with the app stopped. Only run this edition on a trusted personal machine.

VS Code → File → Open Folder → SmartFix-AI. The React source is in frontend/src and the Python source in backend. After frontend changes, run these in CMD from this folder and refresh the page.

    cd frontend
    npm ci
    npm run build
    cd ..

For live editing, keep the backend running and run npm run dev from frontend. Vite proxies /api to the local backend. For a team, use a private Git repository. Inspect changes before committing. Share only code and approved sample data. Keep .env, .venv, node_modules and personal documents out.

## Troubleshooting

- If double-click fails, open CMD in this folder and run Start.bat to see the error. Check python --version or py -3 --version. Keep the extracted folder in a writable location outside cloud sync.
- A busy port usually means the app is already running. Close the previous SmartFix terminal and try again.
- For a fresh virtual environment after moving the folder, rename only .venv to .venv-old and rerun Start.bat.
- The launcher checks .venv/installed.ok. After a dependency change run .venv\Scripts\python.exe -m pip install -r requirements.txt.
- Test with .venv\Scripts\python.exe -m unittest discover -s tests -v. Optional OCR test skips when Tesseract is absent.

See docs/Project.md for architecture, viva notes and limitations.
