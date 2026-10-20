import cv2
import numpy as np
import base64
from io import BytesIO
from PIL import Image
from rapidocr_onnxruntime import RapidOCR

engine = RapidOCR()

def decode_image_bytes(image_data: bytes):
    try:
        nparr = np.frombuffer(image_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is not None:
            return img
    except Exception as e:
        print(f"cv2.imdecode failed: {e}")
    try:
        pil_img = Image.open(BytesIO(image_data)).convert('RGB')
        return cv2.cvtColor(np.array(pil_img), cv2.COLOR_RGB2BGR)
    except Exception as e:
        print(f"PIL Image.open failed: {e}")
    return None

# Test with standard JPEG bytes
test_img = np.full((300, 500, 3), 255, dtype=np.uint8)
cv2.putText(test_img, "Tab Telma 40mg OD", (30, 100), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,0,0), 2)
_, buf = cv2.imencode(".jpg", test_img)
decoded = decode_image_bytes(buf.tobytes())
print("Decoded shape:", decoded.shape if decoded is not None else "None")

res, _ = engine(decoded)
print("OCR Result:", res)
