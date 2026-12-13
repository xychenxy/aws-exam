# AWS AI Practitioner (AIF-C01) practice

A local React (Vite) app for practising the 585 questions from `AIF-C01 585.pdf`.

## Run

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Features

- Questions grouped into 12 topics under the 5 official exam domains
- Wrong answers go to a wrong list automatically; remove one once you understand it
- Bookmark any question (including ones you got right but were unsure about)
- Key-point study notes per topic, linked from every question
- 65-question mock exam, shuffle option, keyboard shortcuts (A–E, Enter, ← →, B)
- Progress is saved in the browser (localStorage); export/import it as JSON

## Regenerating the question data

```bash
python3 -m venv .venv && .venv/bin/pip install pymupdf
.venv/bin/python scripts/extract.py "AIF-C01 585.pdf" build-data
python3 scripts/classify.py build-data/raw_questions.json src/data/questions.json
cp -R build-data/public/img public/
```

Topics are assigned by keyword rules in `scripts/classify.py`; edit the rules to move questions.
# aws-exam
