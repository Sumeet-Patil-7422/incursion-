# RecallScan
Offline medicine batch check. INCURSION 2027, FH-2, Team RoboCraze.

**NOT LISTED does not mean safe.**

## Run
    python -m http.server 8000
Open http://localhost:8000. Photos of test packs are in demo/.

## Phone and live link
Push this folder to a public GitHub repo, then Settings > Pages > Deploy from branch > main / root.
Open the https link on the phone, wait for "Offline ready", then switch on airplane mode.

## Real alert data
    pip install pdfplumber
    python parser/parse_cdsco.py alert.pdf
Then change V in sw.js (v1 to v2) so phones pick up the new data.

## Stack
HTML, JavaScript, Tesseract.js (on-device OCR), JSON ledger with fuzzy matching, Web Speech API, service worker; Python and pdfplumber for parsing.

## Limitations
- ledger.json holds 4 rows typed from the CDSCO NSQ portal (NOV-2026) and 2 SYNTHETIC demo rows. It is a sample, not the full alert list.
- The parser has not been validated on real CDSCO PDFs.
- OCR is English only and weak on embossed or dot-matrix print; confirm every field.
- Hindi and Marathi voice depend on voices installed on the phone.
- The robotic arm is not connected to this app.
