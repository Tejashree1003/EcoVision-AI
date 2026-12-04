
const camera = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const previewImage = document.getElementById("previewImage");

const openCameraButton = document.getElementById("openCamera");
const captureButton = document.getElementById("captureImage");
const analyzeButton = document.getElementById("analyzeImage");
const resultDiv = document.getElementById("result");

let cameraStream = null;
let capturedImageBlob = null;
let previewURL = null;

let cameraOpened = false;
let switchingCamera = false;
let cameraSelect = null;


// Display messages
function showMessage(message) {
    resultDiv.innerText = message;
}


// Stop current camera
function stopCamera() {
    if (cameraStream) {
        const oldStream = cameraStream;

        // Clear first to prevent unwanted camera-switch events
        cameraStream = null;
        camera.srcObject = null;

        oldStream.getTracks().forEach(track => {
            track.stop();
        });
    }
}


// Find available cameras
async function getAvailableCameras() {
    const devices = await navigator.mediaDevices.enumerateDevices();

    return devices.filter(device => {
        return device.kind === "videoinput";
    });
}


// Try to identify the laptop's built-in camera
function findLaptopCamera(cameras) {
    return cameras.find(device => {
        return /integrated|built.?in|internal|laptop|front|user facing|facetime/i
            .test(device.label);
    });
}


// Choose laptop camera as default
function getDefaultCamera(cameras) {
    if (cameras.length === 0) {
        return null;
    }

    const laptopCamera = findLaptopCamera(cameras);

    // Prefer built-in laptop camera
    // If its name cannot be identified, use the first available camera
    return laptopCamera || cameras[0];
}


// Create camera dropdown automatically
function createCameraDropdown() {
    if (cameraSelect) {
        return;
    }

    cameraSelect = document.createElement("select");

    cameraSelect.id = "cameraSelect";
    cameraSelect.style.width = "100%";
    cameraSelect.style.padding = "11px";
    cameraSelect.style.marginTop = "10px";
    cameraSelect.style.marginBottom = "10px";
    cameraSelect.style.borderRadius = "9px";
    cameraSelect.style.border = "1px solid #d4eadd";
    cameraSelect.style.background = "#ffffff";
    cameraSelect.style.color = "#064e3b";
    cameraSelect.style.fontSize = "13px";
    cameraSelect.style.fontFamily = "inherit";
    cameraSelect.style.cursor = "pointer";

    cameraSelect.innerHTML = `
        <option value="">Select camera</option>
    `;

    // Add dropdown below the camera buttons
    const buttonsContainer = document.querySelector(".buttons");

    if (buttonsContainer) {
        buttonsContainer.insertAdjacentElement(
            "afterend",
            cameraSelect
        );
    }

    cameraSelect.addEventListener("change", async () => {
        const selectedDeviceId = cameraSelect.value;

        if (!selectedDeviceId) {
            return;
        }

        await switchCamera(selectedDeviceId);
    });
}


// Update dropdown with available cameras
async function updateCameraDropdown(selectedDeviceId = null) {
    const cameras = await getAvailableCameras();

    createCameraDropdown();

    cameraSelect.innerHTML = "";

    if (cameras.length === 0) {
        const option = document.createElement("option");

        option.value = "";
        option.textContent = "No camera available";

        cameraSelect.appendChild(option);

        return cameras;
    }

    cameras.forEach((device, index) => {
        const option = document.createElement("option");

        option.value = device.deviceId;

        option.textContent = device.label ||
            `Camera ${index + 1}`;

        cameraSelect.appendChild(option);
    });

    if (selectedDeviceId &&
        cameras.some(device => device.deviceId === selectedDeviceId)) {

        cameraSelect.value = selectedDeviceId;

    } else {

        const defaultCamera = getDefaultCamera(cameras);

        if (defaultCamera) {
            cameraSelect.value = defaultCamera.deviceId;
        }
    }

    return cameras;
}


// Start a specific camera
async function startCamera(deviceId) {
    const stream = await navigator.mediaDevices.getUserMedia({
        video: {
            deviceId: {
                exact: deviceId
            }
        },
        audio: false
    });

    cameraStream = stream;
    camera.srcObject = stream;

    await camera.play();

    const videoTrack = stream.getVideoTracks()[0];

    // Detect if the selected camera disconnects
    videoTrack.addEventListener("ended", () => {
        if (cameraOpened && cameraStream === stream) {
            handleCameraDisconnection();
        }
    });

    captureButton.disabled = false;
    openCameraButton.disabled = true;
}


// Open laptop camera by default
openCameraButton.addEventListener("click", async () => {
    try {
        showMessage("Opening laptop camera...");

        cameraOpened = true;

        // Request camera permission first
        const initialStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
        });

        initialStream.getTracks().forEach(track => {
            track.stop();
        });

        // Get camera names after permission
        const cameras = await updateCameraDropdown();

        if (cameras.length === 0) {
            throw new Error("No camera detected.");
        }

        const defaultCamera = getDefaultCamera(cameras);

        if (!defaultCamera) {
            throw new Error("Laptop camera not found.");
        }

        // Start laptop camera by default
        await startCamera(defaultCamera.deviceId);

        cameraSelect.value = defaultCamera.deviceId;

        showMessage(
            "Laptop camera connected!\n\n" +
            "You can select your USB webcam from the camera dropdown."
        );

    } catch (error) {
        console.error("Camera error:", error);

        cameraOpened = false;

        stopCamera();

        captureButton.disabled = true;
        openCameraButton.disabled = false;

        showMessage(
            "Unable to access your camera.\n\n" +
            "Please allow camera permission and try again."
        );
    }
});


// Switch camera when user selects another camera
async function switchCamera(deviceId) {
    if (!cameraOpened || switchingCamera) {
        return;
    }

    switchingCamera = true;

    try {
        showMessage("Switching camera...");

        stopCamera();

        await startCamera(deviceId);

        cameraSelect.value = deviceId;

        showMessage(
            "Camera switched successfully!\n\n" +
            "You can now capture your waste image."
        );

    } catch (error) {
        console.error("Camera switching error:", error);

        showMessage(
            "Could not access the selected camera.\n\n" +
            "Please select another camera."
        );

        await updateCameraDropdown();

    } finally {
        switchingCamera = false;
    }
}


// Handle USB webcam disconnection
async function handleCameraDisconnection() {
    if (!cameraOpened || switchingCamera) {
        return;
    }

    switchingCamera = true;

    try {
        showMessage("Camera disconnected. Switching to laptop camera...");

        stopCamera();

        const cameras = await updateCameraDropdown();

        if (cameras.length === 0) {
            captureButton.disabled = true;
            openCameraButton.disabled = false;

            showMessage(
                "No camera available.\n\nPlease connect a camera."
            );

            return;
        }

        const laptopCamera = getDefaultCamera(cameras);

        if (laptopCamera) {
            await startCamera(laptopCamera.deviceId);

            cameraSelect.value = laptopCamera.deviceId;

            showMessage(
                "Switched back to laptop camera!\n\n" +
                "You can continue using EcoVision AI."
            );
        }

    } catch (error) {
        console.error("Camera fallback error:", error);

        stopCamera();

        captureButton.disabled = true;
        openCameraButton.disabled = false;

        showMessage(
            "Unable to switch camera.\n\n" +
            "Please click Open Camera again."
        );

    } finally {
        switchingCamera = false;
    }
}


// Detect USB camera connection or disconnection
if (navigator.mediaDevices) {
    navigator.mediaDevices.addEventListener("devicechange", async () => {
        if (!cameraOpened) {
            return;
        }

        const cameras = await updateCameraDropdown(
            cameraStream
                ? cameraStream.getVideoTracks()[0].getSettings().deviceId
                : null
        );

        const currentDeviceId = cameraStream
            ? cameraStream.getVideoTracks()[0].getSettings().deviceId
            : null;

        // If the current camera was disconnected,
        // switch back to the laptop camera
        if (
            currentDeviceId &&
            !cameras.some(device => device.deviceId === currentDeviceId)
        ) {
            await handleCameraDisconnection();
        }
    });
}


// Capture image
captureButton.addEventListener("click", () => {
    if (!cameraStream) {
        showMessage("Please open the camera first.");
        return;
    }

    if (!camera.videoWidth || !camera.videoHeight) {
        showMessage("Camera is still starting. Please try again.");
        return;
    }

    const maxSize = 640;

    let width = camera.videoWidth;
    let height = camera.videoHeight;

    // Resize image
    if (width > height && width > maxSize) {
        height = Math.round(height * maxSize / width);
        width = maxSize;

    } else if (height > maxSize) {
        width = Math.round(width * maxSize / height);
        height = maxSize;
    }

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    context.drawImage(camera, 0, 0, width, height);

    canvas.toBlob(blob => {
        if (!blob) {
            showMessage("Could not capture image. Please try again.");
            return;
        }

        capturedImageBlob = blob;

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
        }

        previewURL = URL.createObjectURL(blob);

        previewImage.src = previewURL;
        previewImage.style.display = "block";

        const placeholder = document.querySelector(".preview-placeholder");

        if (placeholder) {
            placeholder.style.display = "none";
        }

        analyzeButton.disabled = false;

        showMessage(
            "Image captured successfully!\n\n" +
            "Click Analyze Waste to continue."
        );

    }, "image/jpeg", 0.8);
});


// Analyze image using Gemini through FastAPI
analyzeButton.addEventListener("click", async () => {
    if (!capturedImageBlob) {
        showMessage("Please capture an image first.");
        return;
    }

    const formData = new FormData();

    formData.append(
        "image",
        capturedImageBlob,
        "waste.jpg"
    );

    analyzeButton.disabled = true;
    captureButton.disabled = true;

    analyzeButton.innerText = "Analyzing...";

    showMessage(
        "EcoVision AI is analyzing your image...\n\n" +
        "Please wait while AI identifies your waste."
    );

    const controller = new AbortController();

    const timeoutId = setTimeout(() => {
        controller.abort();
    }, 90000);

    try {
        const response = await fetch("/analyze", {
            method: "POST",
            body: formData,
            signal: controller.signal
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Waste analysis failed."
            );
        }

        if (!data.success || !data.result) {
            throw new Error("No analysis result was returned.");
        }

        showMessage(data.result);

    } catch (error) {
        console.error("Analysis error:", error);

        if (error.name === "AbortError") {
            showMessage(
                "Analysis timed out.\n\nPlease try again later."
            );
        } else {
            showMessage(
                "Analysis failed.\n\n" + error.message
            );
        }

    } finally {
        clearTimeout(timeoutId);

        analyzeButton.disabled = false;
        captureButton.disabled = false;

        analyzeButton.innerHTML = 'Analyze waste <span>→</span>';
    }
});


// Stop camera when leaving page
window.addEventListener("beforeunload", () => {
    cameraOpened = false;

    stopCamera();

    if (previewURL) {
        URL.revokeObjectURL(previewURL);
    }
});
