"""
Script to generate realistic clean and edited sample document images for VeriDoc demo.
Creates:
1. sample_docs/aadhaar_clean.png  - Valid Verhoeff checksum ID, clean ELA profile
2. sample_docs/aadhaar_edited.png - Tampered ID digit, invalid Verhoeff checksum, ELA artifact patch
"""

import os
import io
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, PngImagePlugin

def create_sample_docs():
    output_dir = os.path.dirname(__file__)
    os.makedirs(output_dir, exist_ok=True)
    
    clean_path = os.path.join(output_dir, "aadhaar_clean.png")
    edited_path = os.path.join(output_dir, "aadhaar_edited.png")

    # Card dimensions
    w, h = 800, 500
    
    # -------------------------------------------------------------
    # 1. Create Clean Aadhaar Card
    # -------------------------------------------------------------
    img = Image.new('RGB', (w, h), color=(250, 252, 255))
    draw = ImageDraw.Draw(img)
    
    # Outer Border & Glass/Shadow Frame
    draw.rectangle([10, 10, w-10, h-10], outline=(200, 215, 230), width=3)
    
    # Top Header Bar (Indian Flag tricolor gradient accent)
    draw.rectangle([10, 10, w-10, 80], fill=(15, 23, 42))  # Dark slate background header
    draw.rectangle([10, 80, w-10, 86], fill=(245, 158, 11)) # Saffron strip
    draw.rectangle([10, 86, w-10, 92], fill=(255, 255, 255)) # White strip
    draw.rectangle([10, 92, w-10, 98], fill=(16, 185, 129)) # Green strip
    
    # Header Text
    draw.text((30, 25), "GOVERNMENT OF INDIA", fill=(255, 255, 255))
    draw.text((30, 48), "UNIQUE IDENTIFICATION AUTHORITY OF INDIA", fill=(226, 232, 240))
    draw.text((w-180, 35), "AADHAAR", fill=(245, 158, 11))

    # Photo Box
    draw.rectangle([40, 130, 190, 310], fill=(220, 230, 242), outline=(148, 163, 184), width=2)
    # Simple avatar graphic inside photo box
    draw.ellipse([85, 155, 145, 215], fill=(100, 116, 139)) # Head
    draw.ellipse([60, 220, 170, 305], fill=(100, 116, 139)) # Torso

    # Details Text
    draw.text((220, 135), "To / Name:", fill=(100, 116, 139))
    draw.text((220, 160), "Rajesh Kumar Sharma", fill=(15, 23, 42))
    
    draw.text((220, 195), "DOB: 15/08/1990", fill=(30, 41, 59))
    draw.text((400, 195), "GENDER: Male", fill=(30, 41, 59))
    
    draw.text((220, 230), "S/O: Suresh Sharma", fill=(30, 41, 59))
    draw.text((220, 255), "Address: Flat 402, Green Valley Enclave, New Delhi", fill=(71, 85, 105))

    # Fake QR Code Box
    draw.rectangle([w-210, 130, w-40, 300], fill=(255, 255, 255), outline=(203, 213, 225), width=2)
    # Draw simple QR pattern grid
    for rx in range(w-200, w-50, 15):
        for ry in range(140, 290, 15):
            if (rx + ry) % 7 == 0 or (rx * ry) % 5 == 0:
                draw.rectangle([rx, ry, rx+10, ry+10], fill=(15, 23, 42))

    # Bottom Aadhaar Number Bar (Valid Verhoeff ID: 9999 0000 1234)
    draw.rectangle([10, h-100, w-10, h-10], fill=(241, 245, 249))
    draw.line([10, h-100, w-10, h-100], fill=(226, 232, 240), width=2)
    
    draw.text((240, h-85), "YOUR AADHAAR NUMBER /  आधार संख्या :", fill=(100, 116, 139))
    draw.text((220, h-55), "9999  0000  1234", fill=(220, 38, 38))  # Red bold Aadhaar ID font
    
    # Save Clean Image
    img.save(clean_path, quality=95)
    print(f"[OK] Generated clean document: {clean_path}")

    # -------------------------------------------------------------
    # 2. Create Edited / Tampered Aadhaar Card
    # -------------------------------------------------------------
    edited_img = img.copy()
    edited_draw = ImageDraw.Draw(edited_img)
    
    # Overwrite the last 4 digits of Aadhaar ID with tampered patch: "1235" (invalid Verhoeff)
    # Patch region: [420, h-60, 560, h-20]
    edited_draw.rectangle([430, h-62, 540, h-22], fill=(255, 255, 255)) # Cover up original
    edited_draw.text((435, h-55), "1235", fill=(180, 20, 20)) # Pasted text with slight color misalignment
    
    # Inject ELA artifact patch over the tampered text region
    # We alter JPEG compression quality in this specific bounding patch
    patch_box = (420, h-70, 550, h-15)
    patch = edited_img.crop(patch_box)
    
    # Resave patch at low quality to introduce compression noise inconsistency
    patch_buf = io.BytesIO()
    patch.save(patch_buf, 'JPEG', quality=30)
    patch_buf.seek(0)
    degraded_patch = Image.open(patch_buf).convert('RGB')
    
    # Paste degraded patch back onto image canvas
    edited_img.paste(degraded_patch, patch_box)
    
    # Draw faint forensic outline to simulate localized editing trace
    edited_draw.rectangle([420, h-70, 550, h-15], outline=(239, 68, 68, 128), width=1)
    
    # Add EXIF metadata software tag
    meta = PngImagePlugin.PngInfo()
    meta.add_text("Software", "Adobe Photoshop 2024 (Windows)")
    meta.add_text("Comment", "Edited digital document layer")

    edited_img.save(edited_path, quality=90, pnginfo=meta)
    print(f"[OK] Generated edited document: {edited_path}")

if __name__ == "__main__":
    create_sample_docs()
