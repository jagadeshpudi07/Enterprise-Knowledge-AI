import os
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.environ.get("GOOGLE_API_KEY")

url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
payload = {
    "contents": [{"parts": [{"text": "hi"}]}]
}
headers = {"Content-Type": "application/json"}

response = requests.post(url, json=payload, headers=headers)
print("STATUS CODE:", response.status_code)
print("RESPONSE:", response.json())
