
import os
import base64

from dotenv import load_dotenv
from google import genai
from google.genai import types

# Load API key
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env file.")

# Gemini configuration
MODEL_NAME = "gemini-3.5-flash-lite"

client = genai.Client(
    api_key=API_KEY,
    http_options=types.HttpOptions(
        timeout=60000,
        retry_options=types.HttpRetryOptions(attempts=1)
    )
)


def analyze_waste(image_bytes, mime_type):

    if not image_bytes:
        raise ValueError("Uploaded image is empty.")

    prompt = """
    You are EcoVision AI, a smart waste identification assistant
    designed for school students.

    Carefully examine the uploaded image.

    Provide ONLY these four sections:

    1. WASTE NAME
    Identify the waste item.

    2. WASTE TYPE
    Mention whether it is biodegradable or non-biodegradable.
    Also mention organic or inorganic, if applicable.

    3. WASTE CATEGORY
    Classify it as food waste, plastic waste, paper waste,
    metal waste, glass waste, e-waste, or another suitable category.

    4. INTERESTING FACTS
    Give 3-4 short and interesting facts about the item.

    IMPORTANT:
    - Use simple English suitable for school students.
    - Keep the response short and clear.
    - Do not guess if the object is unclear.
    - If the image does not show recognizable waste,
      clearly mention that.
    """

    try:
        print("[Gemini] Connecting to Gemini API...")
        print("[Gemini] Model:", MODEL_NAME)
        print("[Gemini] Image type:", mime_type)
        print("[Gemini] Image size:", len(image_bytes), "bytes")

        image_base64 = base64.b64encode(image_bytes).decode("utf-8")

        response = client.interactions.create(
            model=MODEL_NAME,
            input=[
                {
                    "type": "text",
                    "text": prompt
                },
                {
                    "type": "image",
                    "data": image_base64,
                    "mime_type": mime_type
                }
            ]
        )

        result = response.output_text

        if not result:
            raise RuntimeError("Gemini returned an empty response.")

        print("[Gemini] Analysis completed successfully!")

        return result

    except Exception as error:

        print("\n========== ORIGINAL GEMINI ERROR ==========")
        print("Error type:", type(error).__name__)
        print("Error details:", repr(error))
        print("===========================================\n")

        # Preserve the original error for debugging
        raise RuntimeError(
            f"Gemini API request failed: {type(error).__name__}: {error}"
        ) from error
