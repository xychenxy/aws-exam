"""Extract questions from the AIF-C01 PDF into JSON + images.
Usage: python extract.py <pdf> <out_dir>
Requires PyMuPDF (pip install pymupdf)."""
import fitz, json, re, sys, os

pdf, out = sys.argv[1], sys.argv[2]
img_dir = os.path.join(out, "public", "img")
os.makedirs(img_dir, exist_ok=True)
doc = fitz.open(pdf)
NOISE = re.compile(r"^(店铺：学习小店66|https://shop63989109\.taobao\.com/?|Exam [A-Z])$")

# Linear stream of ("t", line) / ("i", filename) in reading order
stream, n_img = [], 0
for pno, page in enumerate(doc):
    if pno == 0:
        continue
    blocks = sorted(page.get_text("dict")["blocks"], key=lambda b: (b["bbox"][1], b["bbox"][0]))
    for b in blocks:
        if b["type"] == 1:
            n_img += 1
            name = f"q{n_img}.{b.get('ext','png')}"
            with open(os.path.join(img_dir, name), "wb") as f:
                f.write(b["image"])
            stream.append(("i", name))
        else:
            for l in b["lines"]:
                s = "".join(sp["text"] for sp in l["spans"]).strip()
                if s and not NOISE.match(s):
                    stream.append(("t", s))

# Split into questions
qs, cur = [], None
for kind, val in stream:
    if kind == "t" and re.match(r"^QUESTION \d+$", val):
        cur = {"num": int(val.split()[1]), "items": []}
        qs.append(cur)
    elif cur:
        cur["items"].append((kind, val))

def join(lines):
    # join wrapped lines into paragraphs
    out = ""
    for l in lines:
        if not out:
            out = l
        elif re.match(r"^(\d+\.|[-•])\s", l) or out.endswith((":",)) and len(l) < 60:
            out += "\n" + l
        else:
            out += " " + l
    return out

result = []
for q in qs:
    stem, opts, expl = [], [], []
    stem_imgs, area_imgs, ans_imgs = [], [], []
    answer, state = "", "stem"
    for kind, val in q["items"]:
        if kind == "i":
            {"stem": stem_imgs, "area": area_imgs, "opts": stem_imgs, "ans": ans_imgs, "sec": ans_imgs, "expl": ans_imgs}[state].append(val)
            continue
        if val.startswith("Correct Answer:") and state != "expl":
            answer = val.split(":", 1)[1].strip(); state = "ans"; continue
        if val.startswith("Section:"):
            state = "sec"; continue
        if val.startswith("Explanation/Reference:"):
            state = "expl"; continue
        if state == "expl":
            if val in ("Explanation:", "Reference:"): continue
            expl.append(val); continue
        if state in ("ans", "sec"):
            if answer == "" and state == "ans": answer = val  # answer text on next line
            continue
        if val == "Hot Area:" or val == "Select and Place:":
            state = "area"; continue
        m = re.match(r"^([A-F])\.\s*(.*)$", val)
        if m and state in ("stem", "opts") and (opts or m.group(1) == "A"):
            opts.append([m.group(1), m.group(2)]); state = "opts"; continue
        if state == "opts":
            opts[-1][1] += " " + val
        elif state == "stem":
            stem.append(val)
    hotspot = bool(area_imgs) or (stem and stem[0] in ("HOTSPOT", "DRAG DROP"))
    if stem and stem[0] in ("HOTSPOT", "DRAG DROP"):
        stem = stem[1:]
    stem_text = join(stem)
    multi = len(answer) > 1 and re.fullmatch(r"[A-F]+", answer or "") is not None
    qtype = "hotspot" if hotspot or not opts else ("multi" if multi else "single")
    result.append({
        "id": q["num"],
        "type": qtype,
        "question": stem_text,
        "options": [{"key": k, "text": t.strip()} for k, t in opts],
        "answer": list(answer) if qtype != "hotspot" else [],
        "answerText": answer if qtype == "hotspot" else "",
        "images": stem_imgs + area_imgs,
        "answerImages": ans_imgs,
        "explanation": "\n".join(expl).strip(),
    })

with open(os.path.join(out, "raw_questions.json"), "w") as f:
    json.dump(result, f, ensure_ascii=False, indent=1)
print(len(result), "questions,", n_img, "images")
from collections import Counter
print(Counter(r["type"] for r in result))
