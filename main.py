from fastapi import FastAPI, Request, UploadFile, File, HTTPException
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from starlette.concurrency import run_in_threadpool

from gemini import analyze_waste


app = FastAPI(title="EcoVision AI")

templates = Jinja2Templates(directory="templates")

app.mount(
    "/static",
    StaticFiles(directory="static"),
    name="static"
)


@app.get("/")
async def home(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="index.html"
    )


@app.post("/analyze")
async def analyze(image: UploadFile = File(...)):

    print("\n================================")
    print("[1] Image request received")
    print("================================")

    try:

        if not image.content_type or not image.content_type.startswith("image/"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a valid image."
            )

        image_bytes = await image.read()

        if not image_bytes:
            raise HTTPException(
                status_code=400,
                detail="Image is empty."
            )

        print("[2] Image received successfully")
        print("Image size:", len(image_bytes), "bytes")

        print("[3] Sending image to Gemini...")

        result = await run_in_threadpool(
            analyze_waste,
            image_bytes,
            image.content_type
        )

        print("[4] Gemini analysis completed successfully")

        return {
            "success": True,
            "result": result
        }

    except HTTPException:
        raise

    except Exception as error:

        print("\n========== ANALYSIS ERROR ==========")
        print(str(error))
        print("====================================\n")

        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    finally:
        await image.close()