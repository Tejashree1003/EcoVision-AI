# EcoVision AI – Smart Waste Identification System

EcoVision AI is an AI-based waste identification web application that helps users identify and understand different types of waste.

The application captures an image of a waste item using a webcam and uses **Google Gemini AI** to analyze it. The result includes the waste name, type, category, and interesting facts in simple English.

## Features

- Capture waste images using a webcam.
- Preview the captured image before analysis.
- Resize and compress the image before uploading.
- Identify waste items using Google Gemini AI.
- Identify biodegradable or non-biodegradable waste.
- Identify organic or inorganic waste, where applicable.
- Classify waste into categories such as food, plastic, paper, metal, glass, and e-waste.
- Display interesting facts about the waste item.
- Show the AI-generated result on the website.
- Handle camera and analysis errors.

## Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | Handles backend requests and image uploads |
| Uvicorn | Runs the FastAPI application |
| Google Gemini API | Analyzes waste images |
| Google Gen AI SDK | Connects Python with Gemini |
| HTML | Creates the webpage structure |
| CSS | Styles the website |
| JavaScript | Handles webcam access, image capture, and API requests |
| Jinja2 | Loads and displays the HTML template |
| Python-dotenv | Loads the API key from the `.env` file |
| Python Multipart | Supports image upload requests |

**Note:** This project uses the browser's JavaScript camera API and HTML Canvas for image capture and resizing. OpenCV is not used in the current implementation.

## How It Works

1. The user opens the EcoVision AI website.
2. The user allows camera permission.
3. The webcam captures an image of a waste item.
4. The image is resized and compressed.
5. The captured image is displayed for preview.
6. The user clicks **Analyze Waste**.
7. The image is sent to the FastAPI backend.
8. The backend sends the image to Google Gemini AI.
9. Gemini analyzes the image and generates the result.
10. The result is displayed on the website.

## Project Structure

```text
EcoVision-AI/
│
├── main.py
├── gemini.py
├── requirements.txt
├── .env
├── .gitignore
│
├── templates/
│   └── index.html
│
└── static/
    ├── style.css
    └── script.js
```

### File Description

| File | Description |
|---|---|
| `main.py` | Creates the FastAPI application, displays the webpage, receives images, and calls the AI analysis function. |
| `gemini.py` | Connects to Gemini and analyzes the waste image. |
| `requirements.txt` | Contains the Python packages required for the project. |
| `.env` | Stores the Gemini API key. |
| `.gitignore` | Excludes private and unnecessary files from GitHub. |
| `index.html` | Contains the structure of the website. |
| `style.css` | Contains the website design and styling. |
| `script.js` | Handles webcam access, image capture, preview, and communication with the backend. |

## Installation and Setup

### 1. Open the Project

Open the EcoVision AI project folder in Visual Studio Code.

### 2. Create a Virtual Environment

Open the terminal in the project folder and run:

```bash
python -m venv venv
```

### 3. Activate the Virtual Environment

For Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Install Required Packages

```bash
pip install -r requirements.txt
```

The project requires:

```text
fastapi
uvicorn
google-genai
python-dotenv
python-multipart
jinja2
```

## Configure Gemini API

EcoVision AI uses the Google Gemini API to analyze images.

### 1. Get an API Key

1. Visit [Google AI Studio](https://aistudio.google.com/apikey).
2. Sign in with your Google account.
3. Create an API key.
4. Copy the key.

### 2. Create the `.env` File

Create a file named `.env` in the main project folder.

Add:

```env
GEMINI_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with your actual Gemini API key.

**Important:** Keep your API key private. Do not upload your `.env` file to GitHub.

## Run the Application

Start the FastAPI server using:

```bash
python -m uvicorn main:app --reload
```

Open your browser and visit:

[http://127.0.0.1:8000](http://127.0.0.1:8000)

The EcoVision AI application will open in your browser.

## Gemini AI Information

The project uses:

- **AI model:** `gemini-3.5-flash-lite`
- **Python SDK:** `google-genai`
- **API provider:** Google Gemini
- **API key source:** Google AI Studio

The Gemini model receives the captured image along with a prompt and generates information about the waste item.

Google provides free-tier and paid-tier API access, depending on model availability and usage. API limits and pricing may change.

Check the official [Gemini API Pricing](https://ai.google.dev/gemini-api/docs/pricing) for current details.

## API Endpoint

### `POST /analyze`

This endpoint receives the captured image from the frontend and sends it for Gemini analysis.

**Request:**
- Method: `POST`
- Endpoint: `/analyze`
- Form field: `image`
- Content type: Multipart form data

**Successful response:**

```json
{
  "success": true,
  "result": "Waste analysis generated by Gemini"
}
```

The result contains the AI-generated waste information.

## Use Cases

EcoVision AI can be used for:

- Waste identification and awareness.
- Learning about different types of waste.
- Understanding biodegradable and non-biodegradable materials.
- Educational demonstrations.
- Initial identification of organic waste in places such as biogas plants.

At a biogas plant, EcoVision AI can help users understand organic waste such as food scraps. It can support waste awareness and initial identification.

However, the application does not physically sort waste, produce biogas, measure gas output, or control plant machinery.

## Limitations

- AI-generated results may not always be accurate.
- Image quality and lighting can affect identification.
- The application analyzes captured images, not continuous live video.
- It does not physically separate or dispose of waste.
- Gemini API usage is subject to Google's availability and usage limits.
- The application requires an internet connection for Gemini analysis.

## Future Improvements

- Add image upload from a computer.
- Add more detailed waste disposal guidance.
- Save previous analysis results.
- Support multiple languages.
- Improve waste identification for different environments.

## Author

**Tejashree Shamkant Pawar**

Student Project – EcoVision AI

## Acknowledgements

- [Google AI Studio](https://aistudio.google.com/)
- [Google Gen AI Python SDK](https://googleapis.github.io/python-genai/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Python](https://www.python.org/)
