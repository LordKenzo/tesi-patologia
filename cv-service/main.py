from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import cv2
import numpy as np
from typing import List
import math

app = FastAPI(title="CV Service - Tesi Patologia", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {"status": "ok", "message": "CV Service is running"}


def detect_colored_markers(image: np.ndarray, color: str = "green") -> List[dict]:
    """
    Detect colored markers in an image using HSV color space.

    Args:
        image: OpenCV image (BGR format)
        color: Color to detect ('green', 'yellow', 'pink')

    Returns:
        List of marker positions with x, y coordinates
    """
    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)

    # Define color ranges in HSV
    color_ranges = {
        "green": ([35, 100, 100], [85, 255, 255]),
        "yellow": ([20, 100, 100], [35, 255, 255]),
        "pink": ([140, 100, 100], [170, 255, 255]),
    }

    if color not in color_ranges:
        color = "green"

    lower, upper = color_ranges[color]
    lower = np.array(lower)
    upper = np.array(upper)

    mask = cv2.inRange(hsv, lower, upper)

    # Find contours
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    markers = []
    for contour in contours:
        area = cv2.contourArea(contour)
        if area > 100:  # Filter small noise
            M = cv2.moments(contour)
            if M["m00"] > 0:
                cx = int(M["m10"] / M["m00"])
                cy = int(M["m01"] / M["m00"])
                markers.append({"x": cx, "y": cy, "area": area})

    # Sort by area (largest first)
    markers.sort(key=lambda m: m["area"], reverse=True)

    return markers


def calculate_angle(p1: dict, p2: dict, p3: dict) -> float:
    """
    Calculate the angle at p2 formed by points p1-p2-p3.

    Args:
        p1, p2, p3: Points with x, y coordinates

    Returns:
        Angle in degrees
    """
    v1 = (p1["x"] - p2["x"], p1["y"] - p2["y"])
    v2 = (p3["x"] - p2["x"], p3["y"] - p2["y"])

    dot_product = v1[0] * v2[0] + v1[1] * v2[1]
    mag_v1 = math.sqrt(v1[0] ** 2 + v1[1] ** 2)
    mag_v2 = math.sqrt(v2[0] ** 2 + v2[1] ** 2)

    if mag_v1 == 0 or mag_v2 == 0:
        return 0.0

    cos_angle = dot_product / (mag_v1 * mag_v2)
    cos_angle = max(-1, min(1, cos_angle))  # Clamp to [-1, 1]

    angle = math.degrees(math.acos(cos_angle))
    return round(angle, 2)


@app.post("/detect-markers")
async def detect_markers(file: UploadFile = File(...), color: str = "green"):
    """
    Detect colored markers in an uploaded image.
    """
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if image is None:
        return {"error": "Could not decode image"}

    markers = detect_colored_markers(image, color)

    return {
        "markers": markers,
        "count": len(markers),
        "image_size": {"width": image.shape[1], "height": image.shape[0]},
    }


@app.post("/calculate-rom")
async def calculate_rom(markers: List[dict]):
    """
    Calculate Range of Motion (ROM) angle from three markers.
    Markers should be ordered: [proximal, joint, distal]
    """
    if len(markers) < 3:
        return {"error": "At least 3 markers required to calculate angle"}

    angle = calculate_angle(markers[0], markers[1], markers[2])

    return {
        "angle": angle,
        "markers_used": markers[:3],
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
