import re

DRUG_DICTIONARY = {
    "Paracetamol": {
        "mistranscriptions": ["parasitamol", "para see tamol"],
        "brands": ["Calpol", "Dolo", "Crocin"]
    },
    "Ibuprofen": {
        "mistranscriptions": ["I be proven", "ibu pro fan", "I view profen"],
        "brands": ["Brufen", "Combiflam"]
    },
    "Tramadol": {
        "mistranscriptions": ["trauma doll", "tram a doll", "trauma dull"],
        "brands": ["Ultracet", "Contramal"]
    },
    "Metformin": {
        "mistranscriptions": ["met for men", "metaphor min"],
        "brands": ["Glycomet", "Glucophage", "Obimet"]
    },
    "Warfarin": {
        "mistranscriptions": ["war for in", "warfare in"],
        "brands": ["Coumadin", "Warf"]
    },
    "Aspirin": {
        "mistranscriptions": ["aspiring", "a spring"],
        "brands": ["Ecosprin", "Disprin"]
    },
    "Atorvastatin": {
        "mistranscriptions": ["a tour of statin", "at or vast a tin"],
        "brands": ["Atorva", "Lipitor", "Storvas"]
    },
    "Azithromycin": {
        "mistranscriptions": ["a with row my sin", "az throw my sin"],
        "brands": ["Azithral", "Zithromax"]
    },
    "Telmisartan": {
        "mistranscriptions": ["tell me sartan", "tele me start on"],
        "brands": ["Telma", "Micardis"]
    },
    "Amlodipine": {
        "mistranscriptions": ["am loading peen", "amlo di pine"],
        "brands": ["Amlodac", "Norvasc"]
    },
    "Metoprolol": {
        "mistranscriptions": ["metal oil", "met oh pro lol"],
        "brands": ["Metolar", "Betaloc", "Seloken"]
    },
    "Levothyroxine": {
        "mistranscriptions": ["leave oh thy rocks in"],
        "brands": ["Thyronorm", "Eltroxin"]
    },
    "Pantoprazole": {
        "mistranscriptions": ["pant oh pray soul", "panto prism"],
        "brands": ["Pan 40", "Pantocid"]
    },
    "Omeprazole": {
        "mistranscriptions": ["oh my prays all", "home a prism"],
        "brands": ["Omez", "Ocid"]
    },
    "Clopidogrel": {
        "mistranscriptions": ["close pedigree", "clopidol grill"],
        "brands": ["Plavix", "Clopilet", "Deplatt"]
    },
}

LOOKUP = {}
for drug, info in DRUG_DICTIONARY.items():
    for mis in info["mistranscriptions"]:
        LOOKUP[mis.lower()] = drug
    for brand in info["brands"]:
        LOOKUP[brand.lower()] = drug

NEGATION_PATTERNS = [
    {"pattern": "kudukka kudadhu",   "lang": "ta", "meaning": "must not give (Tamil)"},
    {"pattern": "mat ghar pe baitho","lang": "hi", "meaning": "do NOT stay home - go to emergency (Hindi)"},
    {"pattern": "band mat karo",     "lang": "hi", "meaning": "do NOT stop medication (Hindi)"},
    {"pattern": "ivvakudadu",        "lang": "te", "meaning": "must not give (Telugu)"},
    {"pattern": "ivvakandi",         "lang": "te", "meaning": "do not give (Telugu)"},
    {"pattern": "ivvaledu",          "lang": "te", "meaning": "not given (Telugu)"},
    {"pattern": "cheyakudadu",       "lang": "te", "meaning": "must not do (Telugu)"},
    {"pattern": "pannakudadhu",      "lang": "ta", "meaning": "must not do (Tamil)"},
    {"pattern": "kudadhu",           "lang": "ta", "meaning": "must not (Tamil)"},
    {"pattern": "venda",             "lang": "ta", "meaning": "don't want (Tamil)"},
    {"pattern": "maadabaradu",       "lang": "kn", "meaning": "must not do (Kannada)"},
    {"pattern": "barodu",            "lang": "kn", "meaning": "must not rise (Kannada)"},
    {"pattern": "beda",              "lang": "kn", "meaning": "don't want (Kannada)"},
    {"pattern": "paadilla",          "lang": "ml", "meaning": "must not (Malayalam)"},
    {"pattern": "aruthhu",           "lang": "ml", "meaning": "should not (Malayalam)"},
    {"pattern": "deu naka",          "lang": "mr", "meaning": "don't give (Marathi)"},
    {"pattern": "nako",              "lang": "mr", "meaning": "don't want (Marathi)"},
    {"pattern": "mat do",            "lang": "hi", "meaning": "don't give (Hindi)"},
    {"pattern": "band karo",         "lang": "hi", "meaning": "stop it (Hindi)"},
    {"pattern": "nahi",              "lang": "hi", "meaning": "no / not (Hindi)"},
]

NEGATION_PATTERNS.sort(key=lambda x: -len(x["pattern"]))

NUMBER_WORDS = {
    "oka": 1, "rendu": 2, "moodu": 3, "naalugu": 4, "aidu": 5,
    "ek": 1, "do": 2, "teen": 3, "chaar": 4, "paanch": 5,
    "onnu": 1, "moonu": 3, "naalu": 4, "anju": 5,
    "ondu": 1, "eradu": 2, "mooru": 3,
}

FREQ_CODES = {
    "OD": "once daily", "BD": "twice daily",
    "TDS": "three times daily", "QDS": "four times daily",
    "PRN": "as needed", "SOS": "if needed", "STAT": "immediately"
}


def correct_drug_names(text):
    corrected = text
    corrections = []
    for wrong, correct in LOOKUP.items():
        pattern = re.compile(re.escape(wrong), re.IGNORECASE)
        if pattern.search(corrected):
            corrected = pattern.sub(correct, corrected)
            corrections.append({
                "original": wrong,
                "corrected": correct,
                "confidence": 95
            })
    return corrected, corrections


def detect_negations(text):
    found = []
    text_lower = text.lower()
    for neg in NEGATION_PATTERNS:
        if neg["pattern"].lower() in text_lower:
            found.append({
                "pattern": neg["pattern"],
                "language": neg["lang"],
                "meaning": neg["meaning"],
                "severity": "CRITICAL"
            })
    return found


def extract_dosages(text):
    dosages = []
    for word, num in NUMBER_WORDS.items():
        pattern = re.compile(
            rf'\b{re.escape(word)}\s+(tablet|mg|ml|units?|drops?)\b',
            re.IGNORECASE
        )
        for match in pattern.finditer(text):
            dosages.append({
                "raw": match.group(0),
                "quantity": num,
                "unit": match.group(1),
                "type": "regional"
            })
    numeric = re.compile(r'(\d+(?:\.\d+)?)\s*(mg|mcg|ml|units?)', re.IGNORECASE)
    for match in numeric.finditer(text):
        dosages.append({
            "raw": match.group(0),
            "quantity": float(match.group(1)),
            "unit": match.group(2),
            "type": "numeric"
        })
    freq = re.compile(r'\b(OD|BD|TDS|QDS|PRN|SOS|STAT)\b')
    for match in freq.finditer(text):
        dosages.append({
            "raw": match.group(0),
            "unit": "frequency",
            "meaning": FREQ_CODES.get(match.group(0), ""),
            "type": "frequency"
        })
    return dosages


def strip_phi(text):
    cleaned = text
    removed = []
    phi_patterns = [
        (r'\b\d{10}\b', '[PHONE]'),
        (r'\b\d{12}\b', '[AADHAAR]'),
        (r'\b[A-Z]{5}\d{4}[A-Z]\b', '[PAN]'),
    ]
    for pattern, replacement in phi_patterns:
        new_text = re.sub(pattern, replacement, cleaned)
        if new_text != cleaned:
            removed.append(replacement)
            cleaned = new_text
    return cleaned, removed


def run_pipeline(raw_text):
    corrected, drug_corrections = correct_drug_names(raw_text)
    negations = detect_negations(corrected)
    dosages = extract_dosages(corrected)
    phi_safe, phi_removed = strip_phi(corrected)
    return {
        "original": raw_text,
        "corrected": corrected,
        "phi_safe": phi_safe,
        "drug_corrections": drug_corrections,
        "negations": negations,
        "dosages": dosages,
        "phi_removed": phi_removed,
    }


if __name__ == "__main__":
    test = "Ramaiah uncle vacharu, I be proven kavali, stent undi ivvakudadu, Parasitamol 650 QDS, trauma doll 50"
    result = run_pipeline(test)
    print("CORRECTIONS:", result["drug_corrections"])
    print("NEGATIONS:", result["negations"])
    print("DOSAGES:", result["dosages"])
    print("CORRECTED:", result["corrected"])