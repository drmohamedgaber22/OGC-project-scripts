import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont
import os
from moviepy.video.io.ImageSequenceClip import ImageSequenceClip
import math


def create_scene_frame(frame_number, total_frames, scene_duration):
    """Generate a frame for the animation"""
    width, height = 1920, 1088  # Changed height to be divisible by 16
    img = Image.new('RGB', (width, height), color='black')
    draw = ImageDraw.Draw(img)

    # Define scene progress (0 to 1)
    scene_progress = min(1.0, frame_number / scene_duration)

    # Scene 1: Dark tunnel vision (frames 0-20% of total)
    if frame_number < total_frames * 0.2:
        # Draw a bright central circle that gets larger as we progress
        radius = int(50 + scene_progress * 300)
        draw.ellipse((width//2-radius, height//2-radius, width//2+radius, height//2+radius), fill=(255, 255, 255))

        # Simulate tunnel vision by darkening the rest of the image
        # Use PIL's image blending instead of alpha compositing
        overlay = Image.new('RGB', (width, height), (0, 0, 0))  # Black background

        # Create a mask for the central circle to keep it bright
        mask_img = Image.new('L', (width, height), 0)  # L mode for grayscale mask
        mask_draw = ImageDraw.Draw(mask_img)
        mask_draw.ellipse((width//2-radius, height//2-radius, width//2+radius, height//2+radius), fill=255)  # White

        # Use the mask to combine original and overlay
        img = Image.composite(img, overlay, mask_img)

    # Scene 2: Blurry navigation (frames 20-35% of total)
    elif frame_number < total_frames * 0.35:
        # Add some random objects to represent obstacles
        for i in range(10):
            x = np.random.randint(0, width)
            y = np.random.randint(0, height)
            size = np.random.randint(20, 80)
            hue = np.random.randint(0, 360)
            rgb = hsv_to_rgb(hue, 0.8, 0.8)

            # Draw slightly blurred rectangles
            draw.rectangle([x, y, x+size, y+size], fill=rgb)

        # Add text overlay about struggles
        font_size = 40
        try:
            font = ImageFont.truetype("DejaVuSans.ttf", font_size)
        except IOError:
            font = ImageFont.load_default()

        text = "Difficulty navigating in low light..."
        text_bbox = draw.textbbox((0, 0), text, font=font)
        text_width = text_bbox[2] - text_bbox[0]
        text_x = (width - text_width) // 2
        draw.text((text_x, height - 100), text, fill="white", font=font)

    # Scene 3: Arrival at clinic (frames 35-50% of total)
    elif frame_number < total_frames * 0.5:
        # Represent entering a brighter environment (clinic)
        bg_color = (int(30 + scene_progress * 60), int(30 + scene_progress * 60), int(50 + scene_progress * 80))
        img = Image.new('RGB', (width, height), color=bg_color)
        draw = ImageDraw.Draw(img)

        # Draw building-like shape representing the clinic
        building_width = 400
        building_height = 500
        building_x = (width - building_width) // 2
        building_y = (height - building_height) // 2

        draw.rectangle([building_x, building_y, building_x + building_width, building_y + building_height], fill=(180, 160, 140))

        # Draw windows
        window_size = 50
        for row in range(2, 6):
            for col in range(2, 6):
                wx = building_x + col * 60
                wy = building_y + row * 60
                draw.rectangle([wx, wy, wx + window_size, wy + window_size], fill=(200, 240, 255))

        # Draw door
        door_width = 80
        door_height = 150
        draw.rectangle([
            building_x + building_width//2 - door_width//2,
            building_y + building_height - door_height,
            building_x + building_width//2 + door_width//2,
            building_y + building_height
        ], fill=(120, 100, 80))

    # Scene 4: Genetic counseling (frames 50-75% of total)
    elif frame_number < total_frames * 0.75:
        # More detailed elements appear as understanding increases
        bg_color = (50, 60, 80)  # Calming blue-gray
        img = Image.new('RGB', (width, height), color=bg_color)
        draw = ImageDraw.Draw(img)

        # Draw a person sitting at a desk with a counselor
        # Simple geometric representation
        # Person 1 (patient)
        draw.ellipse([(width//2 - 300, height//2 - 100), (width//2 - 250, height//2 - 50)], fill=(200, 180, 160))
        draw.rectangle([(width//2 - 285, height//2 - 50), (width//2 - 265, height//2 + 50)], fill=(100, 150, 200))

        # Person 2 (counselor)
        draw.ellipse([(width//2 + 200, height//2 - 100), (width//2 + 250, height//2 - 50)], fill=(200, 180, 160))
        draw.rectangle([(width//2 + 215, height//2 - 50), (width//2 + 235, height//2 + 50)], fill=(150, 120, 180))

        # Draw table between them
        draw.rectangle([(width//2 - 250, height//2 + 30), (width//2 + 200, height//2 + 50)], fill=(160, 120, 80))

        # Draw genetic elements (DNA, chromosomes) that appear gradually
        if frame_number > total_frames * 0.55:
            # DNA double helix
            helix_x = width // 2
            for i in range(8):
                y_pos = height//2 - 150 + i*20
                offset = math.sin(i)*10
                draw.ellipse([(helix_x - 10 + offset, y_pos), (helix_x + 10 + offset, y_pos + 15)], fill=(50, 180, 100))
                draw.ellipse([(helix_x + 30 - 10 + offset, y_pos), (helix_x + 30 + 10 + offset, y_pos + 15)], fill=(50, 180, 100))

                # Connect the helices
                draw.line([(helix_x + offset, y_pos + 7), (helix_x + 30 + offset, y_pos + 7)], fill=(50, 180, 100), width=2)

        if frame_number > total_frames * 0.6:
            # Draw family tree
            # Top parent
            draw.ellipse([(width//2 - 100, height//2 - 250), (width//2 - 50, height//2 - 200)], fill=(180, 160, 140))
            draw.ellipse([(width//2 + 50, height//2 - 250), (width//2 + 100, height//2 - 200)], fill=(180, 160, 140))

            # Lines connecting to children
            draw.line([(width//2 - 75, height//2 - 200), (width//2 - 150, height//2 - 100)], fill="white", width=2)
            draw.line([(width//2 - 75, height//2 - 200), (width//2, height//2 - 100)], fill="white", width=2)
            draw.line([(width//2 + 75, height//2 - 200), (width//2, height//2 - 100)], fill="white", width=2)
            draw.line([(width//2 + 75, height//2 - 200), (width//2 + 150, height//2 - 100)], fill="white", width=2)

            # Children
            draw.ellipse([(width//2 - 170, height//2 - 100), (width//2 - 120, height//2 - 50)], fill=(180, 160, 140))
            draw.ellipse([(width//2 - 20, height//2 - 100), (width//2 + 30, height//2 - 50)], fill=(180, 160, 140))
            draw.ellipse([(width//2 + 130, height//2 - 100), (width//2 + 180, height//2 - 50)], fill=(180, 160, 140))

    # Scene 5: Understanding & hope (frames 75-90% of total)
    elif frame_number < total_frames * 0.9:
        # The image becomes clearer and brighter
        progress_in_scene = (frame_number - total_frames * 0.75) / (total_frames * 0.15)
        bg_brightness = int(80 + progress_in_scene * 100)
        bg_color = (bg_brightness - 20, bg_brightness - 10, bg_brightness)
        img = Image.new('RGB', (width, height), color=bg_color)
        draw = ImageDraw.Draw(img)

        # Draw clearer representations of medical information
        # Draw a chromosome
        chrom_x = width // 2
        chrom_y = height // 2
        chrom_height = 200
        chrom_width = 30

        # Chromosome pair
        draw.rectangle([
            chrom_x - chrom_width//2 - 10, chrom_y - chrom_height//2,
            chrom_x + chrom_width//2 - 10, chrom_y + chrom_height//2
        ], fill=(200, 100, 100))
        draw.rectangle([
            chrom_x - chrom_width//2 + 10, chrom_y - chrom_height//2,
            chrom_x + chrom_width//2 + 10, chrom_y + chrom_height//2
        ], fill=(100, 100, 200))

        # Centromere
        draw.ellipse([
            chrom_x - chrom_width//2 - 15, chrom_y - 10,
            chrom_x + chrom_width//2 + 15, chrom_y + 10
        ], fill=(255, 255, 255))

        # Draw more detailed elements appearing
        if frame_number > total_frames * 0.8:
            # Draw a magnifying glass over the chromosome
            glass_x, glass_y = width//2 + 200, height//2 - 100
            draw.ellipse([glass_x - 50, glass_y - 50, glass_x + 50, glass_y + 50], outline=(200, 200, 200), width=3)
            draw.line([glass_x + 35, glass_y + 35, glass_x + 70, glass_y + 70], fill=(200, 200, 200), width=5)

            # Draw some molecular structures
            for i in range(5):
                mol_x = np.random.randint(50, width-50)
                mol_y = np.random.randint(50, height-50)
                draw.ellipse([mol_x-10, mol_y-10, mol_x+10, mol_y+10], fill=(100, 200, 150))

        # Draw hopeful text
        font_size = 50
        try:
            font = ImageFont.truetype("DejaVuSans.ttf", font_size)
        except IOError:
            font = ImageFont.load_default()

        text = "Understanding brings hope..."
        text_bbox = draw.textbbox((0, 0), text, font=font)
        text_width = text_bbox[2] - text_bbox[0]
        text_x = (width - text_width) // 2
        draw.text((text_x, height - 150), text, fill="white", font=font)

    # Scene 6: Clear vision & clinic logo (frames 90-100% of total)
    else:
        # Full, clear vision
        bg_color = (120, 140, 180)  # Bright, hopeful blue
        img = Image.new('RGB', (width, height), color=bg_color)
        draw = ImageDraw.Draw(img)

        # Draw a clearer representation of the patient's journey
        # Draw house to represent home after gaining understanding
        house_x, house_y = width // 2, height // 2
        roof_x, roof_y = house_x, house_y - 100
        house_width, house_height = 200, 150

        # House body
        draw.rectangle([
            house_x - house_width//2, house_y,
            house_x + house_width//2, house_y + house_height
        ], fill=(220, 200, 180))

        # Roof
        draw.polygon([
            roof_x - house_width//2 - 20, house_y,
            roof_x + house_width//2 + 20, house_y,
            roof_x, roof_y - 50
        ], fill=(180, 100, 100))

        # Door
        door_width, door_height = 50, 100
        draw.rectangle([
            house_x - door_width//2, house_y,
            house_x + door_width//2, house_y + door_height
        ], fill=(120, 80, 60))

        # Windows
        win_size = 40
        draw.rectangle([
            house_x - house_width//2 + 30, house_y + 30,
            house_x - house_width//2 + 30 + win_size, house_y + 30 + win_size
        ], fill=(200, 240, 255))

        draw.rectangle([
            house_x + house_width//2 - 30 - win_size, house_y + 30,
            house_x + house_width//2 - 30, house_y + 30 + win_size
        ], fill=(200, 240, 255))

        # Draw sun to represent clarity and hope
        sun_x, sun_y = width - 150, 150
        draw.ellipse([sun_x - 60, sun_y - 60, sun_x + 60, sun_y + 60], fill=(255, 255, 200))

        # Draw rays
        for i in range(12):
            angle = i * (2 * math.pi / 12)
            x1 = sun_x + 70 * math.cos(angle)
            y1 = sun_y + 70 * math.sin(angle)
            x2 = sun_x + 100 * math.cos(angle)
            y2 = sun_y + 100 * math.sin(angle)
            draw.line([x1, y1, x2, y2], fill=(255, 255, 200), width=5)

        # Draw clinic logo/text
        font_size = 80
        try:
            font = ImageFont.truetype("DejaVuSans.ttf", font_size)
        except IOError:
            font = ImageFont.load_default()

        text = "Ocular Genetics Clinic"
        text_bbox = draw.textbbox((0, 0), text, font=font)
        text_width = text_bbox[2] - text_bbox[0]
        text_x = (width - text_width) // 2
        draw.text((text_x, 50), text, fill="white", font=font)

        # Draw call to action
        cta_font_size = 40
        try:
            cta_font = ImageFont.truetype("DejaVuSans.ttf", cta_font_size)
        except IOError:
            cta_font = ImageFont.load_default()

        cta_text = "Genetic counseling can provide answers"
        cta_bbox = draw.textbbox((0, 0), cta_text, font=cta_font)
        cta_width = cta_bbox[2] - cta_bbox[0]
        cta_x = (width - cta_width) // 2
        draw.text((cta_x, height - 100), cta_text, fill="white", font=cta_font)

    return np.array(img)


def hsv_to_rgb(h, s, v):
    """Convert HSV color to RGB"""
    h = float(h)
    s = float(s)
    v = float(v)
    h60 = h / 60.0
    h60f = math.floor(h60)
    hi = int(h60f) % 6
    f = h60 - h60f
    p = v * (1 - s)
    q = v * (1 - f * s)
    t = v * (1 - (1 - f) * s)
    r, g, b = 0, 0, 0
    if hi == 0:
        r, g, b = v, t, p
    elif hi == 1:
        r, g, b = q, v, p
    elif hi == 2:
        r, g, b = p, v, t
    elif hi == 3:
        r, g, b = p, q, v
    elif hi == 4:
        r, g, b = t, p, v
    elif hi == 5:
        r, g, b = v, p, q
    r, g, b = int(r * 255), int(g * 255), int(b * 255)
    return r, g, b


def create_animation():
    """Create the full animation video"""
    # Video parameters
    fps = 30
    duration = 100  # seconds
    total_frames = fps * duration
    
    print(f"Creating animation: {duration}s at {fps}fps = {total_frames} frames")
    
    # Create temporary directory for frames
    os.makedirs("temp_frames", exist_ok=True)
    
    # Generate frames
    for i in range(total_frames):
        if i % (fps * 5) == 0:  # Print progress every 5 seconds
            print(f"Generating frame {i}/{total_frames} ({i/total_frames*100:.1f}%)")
        
        frame = create_scene_frame(i, total_frames, total_frames/5)
        frame_img = Image.fromarray(frame)
        frame_img.save(f"temp_frames/frame_{i:05d}.png")
    
    print("All frames generated. Creating video...")

    # Use imageio to write the video using ffmpeg
    import imageio

    # Write video file using imageio with ffmpeg
    with imageio.get_writer('rp_patient_journey.mp4', fps=fps, codec='libx264') as writer:
        for i in range(total_frames):
            frame_path = f"temp_frames/frame_{i:05d}.png"
            frame = imageio.imread(frame_path)
            writer.append_data(frame)

    print("Video created: rp_patient_journey.mp4")

    # Clean up temporary frames (optional)
    # Uncomment if you want to remove frames after video creation
    # import shutil
    # shutil.rmtree("temp_frames")


if __name__ == "__main__":
    create_animation()