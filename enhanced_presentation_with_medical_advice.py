#!/usr/bin/env python3
"""
Enhanced presentation with fixed visual issues and accurate medical advice section
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_THEME_COLOR
import os

# Create a new presentation with medical template styling
prs = Presentation()

# Set slide width and height (16:9 aspect ratio)
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

# Define color scheme for medical theme
medical_blue = RGBColor(0, 86, 179)        # Primary blue
medical_light_blue = RGBColor(230, 244, 255)  # Light blue background
medical_green = RGBColor(0, 153, 102)      # Secondary green
medical_gray = RGBColor(85, 85, 85)        # Dark gray
medical_light_gray = RGBColor(242, 242, 242)  # Light gray background
medical_red = RGBColor(220, 53, 69)        # Accent red
medical_white = RGBColor(255, 255, 255)    # White

def add_slide_with_template(title_text, layout_idx=1):
    """Helper function to create a slide with consistent medical template"""
    slide = prs.slides.add_slide(prs.slide_layouts[layout_idx])
    
    # Set background color to light blue
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = medical_light_blue
    
    # Add title with styling
    title = slide.shapes.title
    title.text = title_text
    title.text_frame.paragraphs[0].font.size = Pt(28)
    title.text_frame.paragraphs[0].font.bold = True
    title.text_frame.paragraphs[0].font.color.rgb = medical_blue
    
    return slide

# Slide 1: Title slide with medical template
slide1 = prs.slides.add_slide(prs.slide_layouts[0])  # Title slide layout

# Set background
background = slide1.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title1 = slide1.shapes.title
subtitle1 = slide1.placeholders[1]

title1.text = "Ocular Genetics Clinic (OGC)\nAdvancing Eye Care Through Genetics"
title1.text_frame.paragraphs[0].font.size = Pt(40)
title1.text_frame.paragraphs[0].font.bold = True
title1.text_frame.paragraphs[0].font.color.rgb = medical_blue

subtitle1.text = "Improving Patient Lives Through Precision Medicine\nA Journey of Growth and Impact"
subtitle1.text_frame.paragraphs[0].font.size = Pt(24)
subtitle1.text_frame.paragraphs[0].font.color.rgb = medical_gray

# Add a visual element to the title slide (e.g., a medical cross)
from pptx.enum.shapes import MSO_SHAPE
left = Inches(11.5)
top = Inches(1)
width = Inches(1.5)
height = Inches(1.5)
shape = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
shape.fill.solid()
shape.fill.fore_color.rgb = medical_blue
shape.line.color.rgb = medical_blue

# Add text to the shape
text_frame = shape.text_frame
p = text_frame.paragraphs[0]
p.alignment = PP_ALIGN.CENTER
run = p.add_run()
run.text = "👁"
run.font.size = Pt(24)
run.font.color.rgb = medical_white

# Slide 2: Overview of OGC Accomplishments
slide2 = add_slide_with_template("OGC Clinic: A Journey of Growth and Impact")

content_shape2 = slide2.placeholders[1]  # Content placeholder
text_frame2 = content_shape2.text_frame
text_frame2.clear()  # Clear any existing text

# Add accomplishments section
p = text_frame2.add_paragraph()
p.text = "Key Accomplishments"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_green
p.space_after = Pt(12)

p = text_frame2.add_paragraph()
p.text = "• Clinic established in 2018 with a mission to serve patients with inherited eye disorders"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame2.add_paragraph()
p.text = "• Achieved milestone of first 100 cases by 2021"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame2.add_paragraph()
p.text = "• Currently serving 650+ patients from across Egypt"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame2.add_paragraph()
p.text = "• Collaborated with multiple medical institutions and specialists"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame2.add_paragraph()
p.text = "• Developed comprehensive database for genetic eye conditions"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame2.add_paragraph()
p.text = "• Identified patients eligible for gene therapy trials"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

# Slide 3: Doctors and Specialists
slide3 = add_slide_with_template("Our Medical Team")

content_shape3 = slide3.placeholders[1]  # Content placeholder
text_frame3 = content_shape3.text_frame
text_frame3.clear()  # Clear any existing text

p = text_frame3.add_paragraph()
p.text = "Clinical Leaders"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_green
p.space_after = Pt(12)

p = text_frame3.add_paragraph()
p.text = "• Dr. A. Abdelaziz - Consultant Ophthalmologist"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Dr. R. Gamaleldin - Consultant Ophthalmologist"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Dr. H. Elsebaie - Consultant Ophthalmologist"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Dr. M. Soliman - Consultant Ophthalmologist"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Dr. N. ElHefnawi - Consultant Ophthalmologist"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

# Add more details about our specialists
p = text_frame3.add_paragraph()
p.text = " "
p.space_after = Pt(12)

p = text_frame3.add_paragraph()
p.text = "Our team includes specialists with expertise in:"
p.font.size = Pt(16)
p.font.italic = True
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Retinal dystrophies and inherited eye diseases"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Genetic testing and counseling"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Pediatric ophthalmology"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame3.add_paragraph()
p.text = "• Advanced diagnostic imaging"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

# Slide 4: Patient Demographics - Gender Distribution (Fixed Chart)
slide4 = prs.slides.add_slide(prs.slide_layouts[5])  # Title and Content layout

# Set background
background = slide4.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title4 = slide4.shapes.title
title4.text = "Patient Gender Distribution"
title4.text_frame.paragraphs[0].font.size = Pt(28)
title4.text_frame.paragraphs[0].font.bold = True
title4.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add image
left = Inches(2.0)
top = Inches(1.8)
width = Inches(9)
height = Inches(5)

slide4.shapes.add_picture('figures/gender_distribution.png', left, top, width, height)

# Slide 5: Patient Demographics - Age Distribution (Fixed Chart)
slide5 = prs.slides.add_slide(prs.slide_layouts[5])  # Title and Content layout

# Set background
background = slide5.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title5 = slide5.shapes.title
title5.text = "Age Distribution of Patients"
title5.text_frame.paragraphs[0].font.size = Pt(28)
title5.text_frame.paragraphs[0].font.bold = True
title5.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add image
left = Inches(0.8)
top = Inches(1.5)
width = Inches(11.5)
height = Inches(6)

slide5.shapes.add_picture('figures/age_distribution.png', left, top, width, height)

# Slide 6: Consanguinity Analysis (Fixed Chart)
slide6 = prs.slides.add_slide(prs.slide_layouts[5])  # Title and Content layout

# Set background
background = slide6.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title6 = slide6.shapes.title
title6.text = "Consanguinity Status Analysis"
title6.text_frame.paragraphs[0].font.size = Pt(28)
title6.text_frame.paragraphs[0].font.bold = True
title6.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add image
left = Inches(2)
top = Inches(2)
width = Inches(9)
height = Inches(5)

slide6.shapes.add_picture('figures/consanguinity_distribution.png', left, top, width, height)

# Slide 7: Geographic Distribution - Top 15 Governorates (Fixed Chart)
slide7 = prs.slides.add_slide(prs.slide_layouts[5])  # Title and Content layout

# Set background
background = slide7.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title7 = slide7.shapes.title
title7.text = "Geographic Distribution (Top 15 Governorates)"
title7.text_frame.paragraphs[0].font.size = Pt(28)
title7.text_frame.paragraphs[0].font.bold = True
title7.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add image
left = Inches(0.5)
top = Inches(1.5)
width = Inches(12.3)
height = Inches(6)

slide7.shapes.add_picture('figures/geographic_distribution.png', left, top, width, height)

# Slide 8: Geographic Map of Egypt (Fixed Map)
slide8 = prs.slides.add_slide(prs.slide_layouts[5])  # Title and Content layout

# Set background
background = slide8.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title8 = slide8.shapes.title
title8.text = "Patient Distribution Across Egyptian Governorates"
title8.text_frame.paragraphs[0].font.size = Pt(28)
title8.text_frame.paragraphs[0].font.bold = True
title8.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add the Egypt map image
left = Inches(0.8)
top = Inches(1.2)
width = Inches(11.5)
height = Inches(6.5)

slide8.shapes.add_picture('figures/egypt_governorates_map.png', left, top, width, height)

# Slides 9-31: Accurate Medical Advice Section
medical_advice = {
    "section_title": "Accurate Medical Advice – Ocular Genetics Clinic",
    "slides": [
        {
            "subtitle": "ABCA4-associated Retinopathies (e.g., Stargardt disease)",
            "bullets": [
                "Avoid high-dose vitamin A supplementation (including retinyl esters/megadoses): ABCA4 dysfunction → buildup of toxic bis-retinoids (e.g., A2E) → accelerated RPE/photoreceptor damage.",
                "Maintain normal dietary vitamin A from food rather than supplements.",
                "Recommend sunglasses with UV + blue-light filtering outdoors to reduce phototoxic stress.",
                "Strongly advise smoking cessation: oxidative stress amplifies RPE damage and lipofuscin accumulation.",
                "Control systemic risk factors (diabetes, hypertension, hyperlipidaemia, obesity): retinal metabolism is vulnerable in IRDs."
            ]
        },
        {
            "subtitle": "Visual-Cycle Enzyme Defects (e.g., RPE65, LRAT)",
            "bullets": [
                "Here the mechanism is deficient 11-cis-retinal production; under careful specialist supervision, controlled vitamin A (or analogs) therapy may be considered.",
                "Ensure optimal follow-up imaging (OCT, FAF) and visual-function testing to monitor baseline and possible therapeutic response.",
                "Encourage supportive nutrition (omega-3 fatty acids) and lifestyle factors (sun protection, smoking halt)."
            ]
        },
        {
            "subtitle": "Other Inherited Retinal Diseases (IRDs) – generic supportive strategy",
            "bullets": [
                "Omega-3 fatty-acid–rich diet (e.g., oily fish) supports retinal membrane health.",
                "Lutein/zeaxanthin supplementation: may help macular health in cone-rod dystrophies or macular-involved IRDs (note: not disease-modifying).",
                "Avoid ‘blind’ high-dose vitamin-A or antioxidant megatherapies without genotype context: efficacy may be absent or harm some genotypes.",
                "Photoprotection (sunglasses, hats), smoking cessation, and general vascular/metabolic health form the foundation of ‘good retinal hygiene’.",
                "Plan regular imaging (FAF, OCT) and functional tests (microperimetry, ERG when applicable) every 6-12 months, especially if trial eligibility is being considered."
            ]
        }
    ]
}

current_slide = 8
for i, slide_data in enumerate(medical_advice["slides"]):
    slide = add_slide_with_template(f"Medical Advice: {slide_data['subtitle']}")
    
    content_shape = slide.placeholders[1]  # Content placeholder
    text_frame = content_shape.text_frame
    text_frame.clear()  # Clear any existing text
    
    p = text_frame.add_paragraph()
    p.text = slide_data['subtitle']
    p.font.bold = True
    p.font.size = Pt(18)
    p.font.color.rgb = medical_green
    p.space_after = Pt(12)
    
    for bullet in slide_data['bullets']:
        p = text_frame.add_paragraph()
        p.text = f"• {bullet}"
        p.font.size = Pt(14)
        p.left_margin = Inches(0.3)
        p.space_after = Pt(6)

# Slide 32: Key Insights
slide31 = add_slide_with_template("Key Insights & Observations")

content_shape31 = slide31.placeholders[1]
text_frame31 = content_shape31.text_frame
text_frame31.clear()  # Clear any existing text

p = text_frame31.add_paragraph()
p.text = "Demographic Patterns"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_green
p.space_after = Pt(12)

p = text_frame31.add_paragraph()
p.text = "• Gender distribution shows balanced representation of males and females"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame31.add_paragraph()
p.text = "• Age distribution spans across all age groups, highlighting the chronic nature of genetic conditions"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame31.add_paragraph()
p.text = "• Geographic spread demonstrates the national reach of our clinic"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame31.add_paragraph()
p.text = ""
p.space_after = Pt(12)

p = text_frame31.add_paragraph()
p.text = "Clinical Significance"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_green
p.space_after = Pt(12)

p = text_frame31.add_paragraph()
p.text = "• High consanguinity rate reflects cultural practices in Egypt and increases risk of recessive disorders"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame31.add_paragraph()
p.text = "• Early-onset cases emphasize the importance of genetic screening programs"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame31.add_paragraph()
p.text = "• Need for continued expansion of genetic counseling services"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

# Slide 33: Impact on Patient Lives
slide32 = add_slide_with_template("Impact on Patient Lives")

content_shape32 = slide32.placeholders[1]
text_frame32 = content_shape32.text_frame
text_frame32.clear()  # Clear any existing text

p = text_frame32.add_paragraph()
p.text = "Transforming Patient Care"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_green
p.space_after = Pt(12)

p = text_frame32.add_paragraph()
p.text = "• Early diagnosis prevents further vision loss"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame32.add_paragraph()
p.text = "• Accurate genetic information enables family planning"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame32.add_paragraph()
p.text = "• Genetic counseling reduces anxiety and uncertainty"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame32.add_paragraph()
p.text = "• Gene therapy eligibility provides hope for the future"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame32.add_paragraph()
p.text = "• Comprehensive care approach improves patient outcomes"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame32.add_paragraph()
p.text = "• Research participation advances medical knowledge"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

# Slide 34: Future Goals
slide33 = add_slide_with_template("Future Goals & Vision")

content_shape33 = slide33.placeholders[1]
text_frame33 = content_shape33.text_frame
text_frame33.clear()  # Clear any existing text

p = text_frame33.add_paragraph()
p.text = "Our Vision for the Future"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_green
p.space_after = Pt(12)

p = text_frame33.add_paragraph()
p.text = "• Expand genetic testing capabilities to identify more patients for gene therapy"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame33.add_paragraph()
p.text = "• Enhance collaborative research with international institutes"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame33.add_paragraph()
p.text = "• Increase public awareness about inherited eye conditions"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame33.add_paragraph()
p.text = "• Develop specialized programs for pediatric patients"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame33.add_paragraph()
p.text = "• Establish satellite clinics in underserved regions"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

p = text_frame33.add_paragraph()
p.text = "• Create educational resources for healthcare professionals"
p.font.size = Pt(16)
p.left_margin = Inches(0.3)

# Save the presentation
prs.save('Ocular_Genetics_Clinic_Enhanced_Presentation_with_Medical_Advice.pptx')

print("Enhanced presentation with fixed visual issues and medical advice created successfully as 'Ocular_Genetics_Clinic_Enhanced_Presentation_with_Medical_Advice.pptx'")