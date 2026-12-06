
from fastapi import FastAPI
import requests

app = FastAPI(title="MyAI Assistant")

OLLAMA_URL = "http://localhost:11434/api/generate"

MODEL_NAME = "qwen2.5:1.5b"


@app.get("/")
def home():
    return {
        "message": "Welcome to MyAI!",
        "status": "Running"
    }


@app.get("/chat")
def chat(message: str):

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": MODEL_NAME,
                "prompt": message,
                "stream": False
            },
            timeout=180
        )

        response.raise_for_status()

        result = response.json()

        return {
            "user_message": message,
            "ai_response": result["response"]
        }

    except requests.exceptions.RequestException as e:
        return {
            "error": str(e)
        }
