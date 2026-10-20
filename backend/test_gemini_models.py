import os
from dotenv import load_dotenv
from pathlib import Path
from google import genai

load_dotenv()
parent_env = Path(__file__).resolve().parent.parent / ".env"
if parent_env.exists():
    load_dotenv(dotenv_path=parent_env)

api_key = os.getenv("GEMINI_API_KEY")
print("GEMINI_API_KEY:", api_key[:10] if api_key else "None", "len:", len(api_key) if api_key else 0)

client = genai.Client(api_key=api_key)

candidate_models = ["gemini-3.5-flash", "gemini-3.6-flash", "gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-2.5-flash-lite"]

for m in candidate_models:
    try:
        resp = client.models.generate_content(model=m, contents="Say hello")
        print(f"Model {m}: SUCCESS -> {resp.text.strip()}")
    except Exception as e:
        print(f"Model {m}: FAILED -> {e}")
