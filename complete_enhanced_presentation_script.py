#!/usr/bin/env python3
"""
Enhanced script to create a professional slide presentation for OGC clinic data
with updated charts, accurate maps, medical theme, and improved content structure
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_THEME_COLOR
from pptx.enum.shapes import MSO_SHAPE
import os

# Create a new presentation with medical template styling
prs = Presentation()

# Set slide width and height (16:9 aspect ratio)
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

# Define color scheme for professional medical theme
medical_blue = RGBColor(0, 86, 179)        # Primary blue
medical_light_blue = RGBColor(230, 244, 255)  # Light blue background
medical_green = RGBColor(0, 153, 102)      # Secondary green
medical_gray = RGBColor(85, 85, 85)        # Dark gray
medical_light_gray = RGBColor(242, 242, 242)  # Light gray background
medical_red = RGBColor(220, 53, 69)        # Accent red
medical_white = RGBColor(255, 255, 255)    # White
medical_dark_blue = RGBColor(0, 51, 102)   # Dark blue for contrast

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

def add_consistent_styling(slide):
    """Apply consistent styling to all text elements on a slide"""
    for shape in slide.shapes:
        if hasattr(shape, "text_frame"):
            for paragraph in shape.text_frame.paragraphs:
                paragraph.font.name = "Calibri"
                paragraph.font.size = Pt(16)

# Slide 1: Title slide with medical template
slide1 = prs.slides.add_slide(prs.slide_layouts[0])  # Title slide layout

# Set background
background = slide1.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_dark_blue  # Dark blue background for title slide

title1 = slide1.shapes.title
subtitle1 = slide1.placeholders[1]

title1.text = "Ocular Genetics Clinic (OGC)"
title1.text_frame.paragraphs[0].font.size = Pt(48)
title1.text_frame.paragraphs[0].font.bold = True
title1.text_frame.paragraphs[0].font.color.rgb = medical_white

subtitle1.text = "Advancing Eye Care Through Precision Genetics\nA Journey of Growth and Impact"
subtitle1.text_frame.paragraphs[0].font.size = Pt(24)
subtitle1.text_frame.paragraphs[0].font.color.rgb = medical_light_gray

# Add a visual element to the title slide (e.g., an eye icon)
left = Inches(11.5)
top = Inches(1)
width = Inches(1.5)
height = Inches(1.5)
shape = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
shape.fill.solid()
shape.fill.fore_color.rgb = medical_green
shape.line.color.rgb = medical_white

# Add eye icon text to the shape
text_frame = shape.text_frame
p = text_frame.paragraphs[0]
p.alignment = PP_ALIGN.CENTER
run = p.add_run()
run.text = "👁"
run.font.size = Pt(36)
run.font.color.rgb = medical_white

# Add slide number
txBox = slide1.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "1"
p.font.size = Pt(14)
p.font.color.rgb = medical_light_gray

# Slide 2: Overview of OGC Accomplishments
slide2 = add_slide_with_template("OGC Clinic: A Journey of Growth and Impact")

# Add section header styling
content_shape2 = slide2.placeholders[1]  # Content placeholder
text_frame2 = content_shape2.text_frame
text_frame2.clear()  # Clear any existing text

# Add accomplishments section with better hierarchy
p = text_frame2.add_paragraph()
p.text = "Our Milestones"
p.font.bold = True
p.font.size = Pt(24)
p.font.color.rgb = medical_green
p.space_after = Pt(20)

p = text_frame2.add_paragraph()
p.text = "• Clinic established in 2018 with mission to serve patients with inherited eye disorders"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame2.add_paragraph()
p.text = "• Achieved milestone of first 100 cases by 2021"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame2.add_paragraph()
p.text = "• Currently serving 650+ patients from across Egypt"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame2.add_paragraph()
p.text = "• Collaborated with multiple medical institutions and specialists"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame2.add_paragraph()
p.text = "• Developed comprehensive database for genetic eye conditions"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame2.add_paragraph()
p.text = "• Identified patients eligible for gene therapy trials"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

# Add slide number
txBox = slide2.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "2"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 3: Doctors and Specialists
slide3 = add_slide_with_template("Our Medical Team & Expertise")

content_shape3 = slide3.placeholders[1]  # Content placeholder
text_frame3 = content_shape3.text_frame
text_frame3.clear()  # Clear any existing text

p = text_frame3.add_paragraph()
p.text = "Clinical Leaders"
p.font.bold = True
p.font.size = Pt(24)
p.font.color.rgb = medical_green
p.space_after = Pt(20)

p = text_frame3.add_paragraph()
p.text = "• Dr. A. Abdelaziz - Consultant Ophthalmologist"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame3.add_paragraph()
p.text = "• Dr. R. Gamaleldin - Consultant Ophthalmologist"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame3.add_paragraph()
p.text = "• Dr. H. Elsebaie - Consultant Ophthalmologist"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame3.add_paragraph()
p.text = "• Dr. M. Soliman - Consultant Ophthalmologist"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame3.add_paragraph()
p.text = "• Dr. N. ElHefnawi - Consultant Ophthalmologist"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

# Add more details about our specialists
p = text_frame3.add_paragraph()
p.text = " "
p.space_after = Pt(16)

p = text_frame3.add_paragraph()
p.text = "Our team provides expertise in:"
p.font.size = Pt(18)
p.font.italic = True
p.left_margin = Inches(0.5)
p.space_after = Pt(12)

p = text_frame3.add_paragraph()
p.text = "• Retinal dystrophies and inherited eye diseases"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame3.add_paragraph()
p.text = "• Genetic testing and counseling"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame3.add_paragraph()
p.text = "• Pediatric ophthalmology"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame3.add_paragraph()
p.text = "• Advanced diagnostic imaging"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

# Add slide number
txBox = slide3.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "3"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 4: Importance of the Clinic for Patients
slide4 = add_slide_with_template("Why the OGC Clinic Matters")

content_shape4 = slide4.placeholders[1]  # Content placeholder
text_frame4 = content_shape4.text_frame
text_frame4.clear()  # Clear any existing text

p = text_frame4.add_paragraph()
p.text = "Critical Services We Provide"
p.font.bold = True
p.font.size = Pt(24)
p.font.color.rgb = medical_green
p.space_after = Pt(20)

p = text_frame4.add_paragraph()
p.text = "• Accurate Diagnosis"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_blue
p.space_after = Pt(8)

p = text_frame4.add_paragraph()
p.text = "  - Identify specific genetic mutations causing vision loss"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = "  - Distinguish between similar conditions with different treatments"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = "  - Enable personalized treatment plans"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = " "
p.space_after = Pt(12)

p = text_frame4.add_paragraph()
p.text = "• Genetic Counseling"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_blue
p.space_after = Pt(8)

p = text_frame4.add_paragraph()
p.text = "  - Family planning advice based on genetic risk"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = "  - Understanding inheritance patterns"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = "  - Risk assessment for relatives"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = " "
p.space_after = Pt(12)

p = text_frame4.add_paragraph()
p.text = "• Gene Therapy Opportunities"
p.font.bold = True
p.font.size = Pt(20)
p.font.color.rgb = medical_blue
p.space_after = Pt(8)

p = text_frame4.add_paragraph()
p.text = "  - Identify patients eligible for clinical trials"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = "  - Provide access to cutting-edge treatments"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

p = text_frame4.add_paragraph()
p.text = "  - Stay updated with latest therapeutic options"
p.font.size = Pt(16)
p.left_margin = Inches(0.5)

# Add slide number
txBox = slide4.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "4"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 5: Gender Distribution (Pie Chart)
slide5 = prs.slides.add_slide(prs.slide_layouts[5])  # Title and Content layout

# Set background
background = slide5.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title5 = slide5.shapes.title
title5.text = "Patient Gender Distribution"
title5.text_frame.paragraphs[0].font.size = Pt(28)
title5.text_frame.paragraphs[0].font.bold = True
title5.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add image (using the original filename)
left = Inches(2.0)
top = Inches(1.8)
width = Inches(9)
height = Inches(5)

slide5.shapes.add_picture('figures/gender_distribution_improved.png', left, top, width, height)

# Add slide number
txBox = slide5.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "5"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 6: Age Distribution (with percentages)
slide6 = prs.slides.add_slide(prs.slide_layouts[5])

# Set background
background = slide6.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title6 = slide6.shapes.title
title6.text = "Age Distribution of Patients"
title6.text_frame.paragraphs[0].font.size = Pt(28)
title6.text_frame.paragraphs[0].font.bold = True
title6.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add the updated age distribution chart with percentages
left = Inches(0.8)
top = Inches(1.5)
width = Inches(11.5)
height = Inches(5.5)

slide6.shapes.add_picture('figures/age_distribution.png', left, top, width, height)

# Add slide number
txBox = slide6.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "6"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 7: Consanguinity Analysis
slide7 = prs.slides.add_slide(prs.slide_layouts[5])

# Set background
background = slide7.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title7 = slide7.shapes.title
title7.text = "Consanguinity Status Analysis"
title7.text_frame.paragraphs[0].font.size = Pt(28)
title7.text_frame.paragraphs[0].font.bold = True
title7.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add image
left = Inches(2)
top = Inches(2)
width = Inches(9)
height = Inches(5.5)

slide7.shapes.add_picture('figures/consanguinity_distribution_improved.png', left, top, width, height)

# Add slide number
txBox = slide7.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "7"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 8: Geographic Distribution
slide8 = prs.slides.add_slide(prs.slide_layouts[5])

# Set background
background = slide8.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title8 = slide8.shapes.title
title8.text = "Geographic Distribution (Top 15 Governorates)"
title8.text_frame.paragraphs[0].font.size = Pt(28)
title8.text_frame.paragraphs[0].font.bold = True
title8.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add image
left = Inches(0.5)
top = Inches(1.5)
width = Inches(12.3)
height = Inches(5.5)

slide8.shapes.add_picture('figures/geographic_distribution_improved.png', left, top, width, height)

# Add slide number
txBox = slide8.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "8"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 9: Geographic Map of Egypt
slide9 = prs.slides.add_slide(prs.slide_layouts[5])

# Set background
background = slide9.background
fill = background.fill
fill.solid()
fill.fore_color.rgb = medical_light_blue

title9 = slide9.shapes.title
title9.text = "Patient Distribution Across Egyptian Governorates"
title9.text_frame.paragraphs[0].font.size = Pt(28)
title9.text_frame.paragraphs[0].font.bold = True
title9.text_frame.paragraphs[0].font.color.rgb = medical_blue

# Add the updated Egypt map image (using the accurate one if available)
egypt_map_path = 'figures/egypt_governorates_map_accurate.png'
if not os.path.exists(egypt_map_path):
    egypt_map_path = 'figures/egypt_governorates_map.png'  # fallback

left = Inches(0.8)
top = Inches(1.2)
width = Inches(11.5)
height = Inches(5.8)

slide9.shapes.add_picture(egypt_map_path, left, top, width, height)

# Add slide number
txBox = slide9.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "9"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 10: Key Insights
slide10 = add_slide_with_template("Key Insights & Observations")

content_shape10 = slide10.placeholders[1]
text_frame10 = content_shape10.text_frame
text_frame10.clear()  # Clear any existing text

p = text_frame10.add_paragraph()
p.text = "Demographic Patterns"
p.font.bold = True
p.font.size = Pt(24)
p.font.color.rgb = medical_green
p.space_after = Pt(20)

p = text_frame10.add_paragraph()
p.text = "• Gender distribution shows balanced representation of males and females"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame10.add_paragraph()
p.text = "• Age distribution spans across all age groups, highlighting the chronic nature of genetic conditions"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame10.add_paragraph()
p.text = "• Geographic spread demonstrates the national reach of our clinic"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame10.add_paragraph()
p.text = ""
p.space_after = Pt(16)

p = text_frame10.add_paragraph()
p.text = "Clinical Significance"
p.font.bold = True
p.font.size = Pt(24)
p.font.color.rgb = medical_green
p.space_after = Pt(20)

p = text_frame10.add_paragraph()
p.text = "• High consanguinity rate reflects cultural practices in Egypt and increases risk of recessive disorders"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame10.add_paragraph()
p.text = "• Early-onset cases emphasize the importance of genetic screening programs"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame10.add_paragraph()
p.text = "• Need for continued expansion of genetic counseling services"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

# Add slide number
txBox = slide10.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "10"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 11: Impact on Patient Lives
slide11 = add_slide_with_template("Impact on Patient Lives")

content_shape11 = slide11.placeholders[1]
text_frame11 = content_shape11.text_frame
text_frame11.clear()  # Clear any existing text

p = text_frame11.add_paragraph()
p.text = "Transforming Patient Care"
p.font.bold = True
p.font.size = Pt(24)
p.font.color.rgb = medical_green
p.space_after = Pt(20)

p = text_frame11.add_paragraph()
p.text = "• Early diagnosis prevents further vision loss"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame11.add_paragraph()
p.text = "• Accurate genetic information enables family planning"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame11.add_paragraph()
p.text = "• Genetic counseling reduces anxiety and uncertainty"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame11.add_paragraph()
p.text = "• Gene therapy eligibility provides hope for the future"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame11.add_paragraph()
p.text = "• Comprehensive care approach improves patient outcomes"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame11.add_paragraph()
p.text = "• Research participation advances medical knowledge"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

# Add slide number
txBox = slide11.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "11"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Slide 12: Future Goals
slide12 = add_slide_with_template("Future Goals & Vision")

content_shape12 = slide12.placeholders[1]
text_frame12 = content_shape12.text_frame
text_frame12.clear()  # Clear any existing text

p = text_frame12.add_paragraph()
p.text = "Our Vision for the Future"
p.font.bold = True
p.font.size = Pt(24)
p.font.color.rgb = medical_green
p.space_after = Pt(20)

p = text_frame12.add_paragraph()
p.text = "• Expand genetic testing capabilities to identify more patients for gene therapy"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame12.add_paragraph()
p.text = "• Enhance collaborative research with international institutes"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame12.add_paragraph()
p.text = "• Increase public awareness about inherited eye conditions"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame12.add_paragraph()
p.text = "• Develop specialized programs for pediatric patients"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame12.add_paragraph()
p.text = "• Establish satellite clinics in underserved regions"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

p = text_frame12.add_paragraph()
p.text = "• Create educational resources for healthcare professionals"
p.font.size = Pt(18)
p.left_margin = Inches(0.5)
p.space_after = Pt(8)

# Add slide number
txBox = slide12.shapes.add_textbox(Inches(12), Inches(6.8), Inches(1), Inches(0.5))
tf = txBox.text_frame
p = tf.paragraphs[0]
p.alignment = PP_ALIGN.RIGHT
p.text = "12"
p.font.size = Pt(14)
p.font.color.rgb = medical_gray

# Save the presentation
prs.save('Ocular_Genetics_Clinic_Completely_Enhanced_Presentation.pptx')

print("Completely enhanced presentation with professional medical template created successfully as 'Ocular_Genetics_Clinic_Completely_Enhanced_Presentation.pptx'")