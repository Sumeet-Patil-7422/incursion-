"""Usage: python parse_cdsco.py alert1.pdf [alert2.pdf ...]   -> writes ../ledger.json
Needs: pip install pdfplumber. Always compare the output with the PDF by hand."""
import json, re, sys, datetime
from pathlib import Path
import pdfplumber

KEYS = {"product": ("name of drug", "drug name", "product", "name of the drug"), "batch": ("batch", "b.no", "b. no"),
        "maker": ("manufactured by", "manufacturer"), "expiry": ("expiry", "exp date", "exp. date")}
clean = lambda c: " ".join((c or "").split())

def parse(path):
    rows, cols = [], None
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages:
            for table in page.extract_tables():
                for raw in table:
                    cells = [clean(c) for c in raw]
                    found = {k: i for k, names in KEYS.items() for i, c in enumerate(cells) if any(n in c.lower() for n in names)}
                    if "batch" in found and "product" in found:
                        cols = found; continue
                    if not cols: continue
                    get = lambda k: cells[cols[k]] if k in cols and cols[k] < len(cells) else ""
                    batch = re.sub(r"^(B\.?\s*No\.?|Batch(\s*No\.?)?)\s*[:\-]?\s*", "", get("batch"), flags=re.I)
                    if batch and get("product"):
                        rows.append({"product": get("product"), "maker": get("maker"), "batch": batch,
                                     "expiry": get("expiry"), "source": Path(path).name})
    return rows

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    records = []
    for p in sys.argv[1:]:
        r = parse(p); print(p, len(r), "rows"); records += r
    if not records: sys.exit("No rows found. ledger.json left unchanged.")
    out = Path(__file__).resolve().parent.parent / "ledger.json"
    out.write_text(json.dumps({"label": "CDSCO alerts", "updated": str(datetime.date.today()), "records": records}, indent=1, ensure_ascii=False), encoding="utf-8")
    print("Wrote", len(records), "records to", out)
