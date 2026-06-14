# Brahmo AI Clinical Knowledge Extraction Pipeline

## Overview

This project implements a clinical knowledge extraction pipeline designed to process doctor voice-note transcripts and convert them into structured clinical knowledge.

The system focuses on four key healthcare challenges:

* Drug name transcription errors
* Multilingual clinical instructions
* Dosage extraction
* Patient Health Information (PHI) protection

The output is transformed into structured knowledge nodes that can be consumed by downstream healthcare AI systems.

---

## Features

### 1. Drug Normalization

Corrects common speech-to-text transcription mistakes and brand names.

Examples:

| Input       | Output      |
| ----------- | ----------- |
| parasitamol | Paracetamol |
| I be proven | Ibuprofen   |
| trauma doll | Tramadol    |
| Glycomet    | Metformin   |

---

### 2. Multilingual Negation Detection

Detects safety-critical negations across multiple Indian languages.

Supported Languages:

* Telugu
* Hindi
* Tamil
* Kannada
* Malayalam
* Marathi

Examples:

| Phrase          | Meaning       |
| --------------- | ------------- |
| ivvakudadu      | must not give |
| ivvakandi       | do not give   |
| mat do          | don't give    |
| kudukka kudadhu | must not give |

---

### 3. Dosage Extraction

Extracts:

* mg
* mcg
* ml
* units
* OD
* BD
* TDS
* QDS
* SOS
* STAT

Example:

Input:

Paracetamol 650 mg BD

Output:

650 mg
BD (twice daily)

---

### 4. PHI Protection

Automatically removes:

* Phone numbers
* Aadhaar numbers
* PAN numbers

Examples:

9876543210 → [PHONE]

---

### 5. Knowledge Node Generation

Converts extracted information into structured nodes.

Node Types:

* CONSTRAINT
* DECISION
* FACT
* ANTI_PATTERN

Example:

```json
[
  {
    "type": "CONSTRAINT",
    "content": "must not give (Telugu)"
  },
  {
    "type": "FACT",
    "content": "Paracetamol corrected from parasitamol"
  }
]
```

---

## Architecture

Doctor Voice Note
↓
Drug Normalization
↓
Negation Detection
↓
Dosage Extraction
↓
PHI Removal
↓
Knowledge Node Generation
↓
Structured Output

---

## Technology Stack

Frontend

* React
* JavaScript
* Tailwind CSS

Backend

* FastAPI
* Python

Processing Layer

* Regex-based extraction
* Dictionary-based normalization
* Rule-based clinical knowledge extraction

---

## Setup Instructions

### Backend

Install dependencies:

```bash
pip install fastapi uvicorn python-dotenv anthropic
```

Run server:

```bash
uvicorn main:app --reload --port 8000
```

### Frontend

Install dependencies:

```bash
npm install
```

Run frontend:

```bash
npm start
```

---

## Cost Analysis

| Component            | Cost             |
| -------------------- | ---------------- |
| Drug Normalization   | $0               |
| Negation Detection   | $0               |
| Dosage Extraction    | $0               |
| PHI Removal          | $0               |
| Knowledge Extraction | $0               |
| Total Runtime Cost   | Approximately $0 |

The solution uses deterministic processing and can operate without paid LLM inference.

---

## Future Improvements

* Clinical ontology integration
* Knowledge graph construction
* Semantic node extraction
* Retrieval Augmented Generation (RAG)
* Hospital-specific context injection
* FHIR-compatible outputs

---

## Author

Abhignya Ayyagari

Lead Full-Stack Developer Assessment Submission
