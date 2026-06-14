from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import anthropic
import os
import json
from dotenv import load_dotenv
from medical_intelligence import run_pipeline

load_dotenv()

print("API KEY FOUND:", bool(os.getenv("ANTHROPIC_API_KEY")))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))


class TranscriptRequest(BaseModel):
    text: str


@app.post("/api/process")
async def process_transcript(request: TranscriptRequest):
    result = run_pipeline(request.text)
    return result


@app.post("/api/extract-nodes")
async def extract_nodes(request: TranscriptRequest):
    pipeline_result = run_pipeline(request.text)

    nodes = []

    # CONSTRAINT nodes from negations
    for neg in pipeline_result["negations"]:
        nodes.append({
            "type": "CONSTRAINT",
            "content": neg["meaning"]
        })

    # FACT nodes from dosage information
    for dosage in pipeline_result["dosages"]:
        nodes.append({
            "type": "FACT",
            "content": dosage["raw"]
        })

    # FACT nodes from drug corrections
    for correction in pipeline_result["drug_corrections"]:
        nodes.append({
            "type": "FACT",
            "content": f"{correction['original']} corrected to {correction['corrected']}"
        })

    # FACT node if PHI was removed
    if pipeline_result["phi_removed"]:
        nodes.append({
            "type": "FACT",
            "content": f"PHI removed: {', '.join(pipeline_result['phi_removed'])}"
        })

    # Basic decision detection
    decision_keywords = [
        "prescribe",
        "start",
        "continue",
        "give",
        "administer",
        "begin",
        "advise"
    ]

    text_lower = pipeline_result["corrected"].lower()

    for keyword in decision_keywords:
        if keyword in text_lower:
            nodes.append({
                "type": "DECISION",
                "content": f"Doctor action detected: {keyword}"
            })

    # Prevent empty response
    if not nodes:
        nodes.append({
            "type": "FACT",
            "content": "No structured knowledge extracted"
        })

    return {
        "nodes": nodes,
        "pipeline": pipeline_result
    }


@app.get("/api/health")
def health():
    return {"status": "running"}