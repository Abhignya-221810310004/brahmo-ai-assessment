# Data Sources

This document describes the sources used to build the clinical normalization dictionaries, multilingual negation patterns, dosage mappings, and healthcare terminology used in this assessment.

---

## Drug Names

Drug names were compiled from publicly available generic medicines commonly prescribed in India.

Examples:

* Paracetamol
* Ibuprofen
* Tramadol
* Metformin
* Warfarin
* Aspirin
* Atorvastatin
* Azithromycin
* Telmisartan
* Amlodipine
* Metoprolol
* Levothyroxine
* Pantoprazole
* Omeprazole
* Clopidogrel

Sources:

* National List of Essential Medicines (India)
* Public prescribing information
* Generic medicine references
* Common Indian prescribing terminology

---

## Brand Names

Brand-to-generic mappings were created using publicly available pharmaceutical references.

Examples:

| Brand    | Generic      |
| -------- | ------------ |
| Calpol   | Paracetamol  |
| Dolo     | Paracetamol  |
| Crocin   | Paracetamol  |
| Brufen   | Ibuprofen    |
| Glycomet | Metformin    |
| Ecosprin | Aspirin      |
| Lipitor  | Atorvastatin |
| Telma    | Telmisartan  |

Sources:

* Public drug references
* Manufacturer product information
* Indian pharmaceutical catalogs

---

## Speech Recognition Error Patterns

Common mistranscriptions were manually curated based on phonetic similarity observed in speech-to-text systems.

Examples:

| Transcription Error   | Correct Drug  |
| --------------------- | ------------- |
| parasitamol           | Paracetamol   |
| I be proven           | Ibuprofen     |
| trauma doll           | Tramadol      |
| leave oh thy rocks in | Levothyroxine |

Source:

* Manual curation
* Speech-to-text error analysis

---

## Multilingual Negation Patterns

Negation patterns were compiled from commonly used healthcare instructions in Indian languages.

Languages:

* Telugu
* Hindi
* Tamil
* Kannada
* Malayalam
* Marathi

Examples:

* ivvakudadu
* ivvakandi
* mat do
* band mat karo
* kudukka kudadhu
* maadabaradu
* aruthhu
* deu naka

Source:

* Native language usage
* Public linguistic references
* Common healthcare communication patterns

---

## Dosage and Frequency Standards

Frequency codes follow standard clinical abbreviations.

Examples:

| Code | Meaning           |
| ---- | ----------------- |
| OD   | Once Daily        |
| BD   | Twice Daily       |
| TDS  | Three Times Daily |
| QDS  | Four Times Daily  |
| SOS  | If Needed         |
| STAT | Immediately       |

Source:

* Standard prescribing abbreviations
* Clinical documentation conventions

---

## PHI Patterns

PHI detection patterns were implemented using regex rules for:

* Phone Numbers
* Aadhaar Numbers
* PAN Numbers

Source:

* Government-issued identifier formats
* Publicly documented validation formats

---

## Notes

All datasets and mappings used in this assessment were derived from publicly available information and manually curated for demonstration purposes.

No real patient data was used in the development or testing of this project.
