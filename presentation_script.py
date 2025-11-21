#!/usr/bin/env python3
"""
Script to create a slide presentation about OGC clinic data
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
import os

# Create a new presentation
prs = Presentation()

# Set slide width and height (16:9 aspect ratio)
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

# Slide 1: Title slide
slide1 = prs.slides.add_slide(prs.slide_layouts[0])  # Title slide layout
title1 = slide1.shapes.title
subtitle1 = slide1.placeholders[1]

title1.text = "Ocular Genetics Clinic (OGC)\nPatient Data Analysis"
title1.text_frame.paragraphs[0].font.size = Pt(44)
title1.text_frame.paragraphs[0].font.bold = True

subtitle1.text = "Understanding the Importance of Our Ocular Genetics Services\nA Comprehensive Analysis of Patient Demographics and Clinical Patterns"
subtitle1.text_frame.paragraphs[0].font.size = Pt(28)

# Slide 2: Introduction
slide2 = prs.slides.add_slide(prs.slide_layouts[1])  # Title and Content layout
title2 = slide2.shapes.title
title2.text = "Introduction to Ocular Genetics Clinic"

content_shape2 = slide2.placeholders[1]  # Content placeholder
text_frame2 = content_shape2.text_frame

p = text_frame2.add_paragraph()
p.text = "About the OGC Clinic"
p.font.bold = True
p.font.size = Pt(24)

p = text_frame2.add_paragraph()
p.text = "• Specialized clinic for inherited eye disorders and genetic conditions affecting vision"
p.font.size = Pt(18)

p = text_frame2.add_paragraph()
p.text = "• Focus on early detection and management of hereditary eye diseases"
p.font.size = Pt(18)

p = text_frame2.add_paragraph()
p.text = "• Providing genetic counseling and family screening services"
p.font.size = Pt(18)

p = text_frame2.add_paragraph()
p.text = "• Aiming to improve patient outcomes through precision medicine approaches"
p.font.size = Pt(18)

# Slide 3: Gender Distribution
slide3 = prs.slides.add_slide(prs.slide_layouts[5])  # Title and Content layout
title3 = slide3.shapes.title
title3.text = "Patient Gender Distribution"

# Add image
left = Inches(1.5)
top = Inches(2)
width = Inches(10)
height = Inches(4)

slide3.shapes.add_picture('figures/gender_distribution.png', left, top, width, height)

# Slide 4: Age Distribution
slide4 = prs.slides.add_slide(prs.slide_layouts[5])
title4 = slide4.shapes.title
title4.text = "Age Distribution of Patients"

# Add image
left = Inches(1)
top = Inches(1.5)
width = Inches(11)
height = Inches(5)

slide4.shapes.add_picture('figures/age_distribution.png', left, top, width, height)

# Slide 5: Consanguinity Analysis
slide5 = prs.slides.add_slide(prs.slide_layouts[5])
title5 = slide5.shapes.title
title5.text = "Consanguinity Status Analysis"

# Add image
left = Inches(1.5)
top = Inches(2)
width = Inches(10)
height = Inches(4)

slide5.shapes.add_picture('figures/consanguinity_distribution.png', left, top, width, height)

# Slide 6: Geographic Distribution
slide6 = prs.slides.add_slide(prs.slide_layouts[5])
title6 = slide6.shapes.title
title6.text = "Geographic Distribution (Top 15 Governorates)"

# Add image
left = Inches(0.5)
top = Inches(1.5)
width = Inches(12)
height = Inches(5)

slide6.shapes.add_picture('figures/geographic_distribution.png', left, top, width, height)

# Slide 7: Interactive Map
slide7 = prs.slides.add_slide(prs.slide_layouts[5])
title7 = slide7.shapes.title
title7.text = "Geographic Distribution Across Egypt"

# Add informative text about the HTML map
left = Inches(1)
top = Inches(2)
width = Inches(11)
height = Inches(4)

textbox = slide7.shapes.add_textbox(left, top, width, height)
text_frame = textbox.text_frame

p = text_frame.add_paragraph()
p.text = "Interactive Map Available"
p.font.bold = True
p.font.size = Pt(28)
p.alignment = PP_ALIGN.CENTER

p = text_frame.add_paragraph()
p.text = "An interactive map of patient distribution across Egyptian governorates is available as an HTML file."
p.font.size = Pt(20)
p.alignment = PP_ALIGN.CENTER

p = text_frame.add_paragraph()
p.text = "File: figures/egypt_map.html"
p.font.size = Pt(18)
p.alignment = PP_ALIGN.CENTER

p = text_frame.add_paragraph()
p.text = "This allows detailed exploration of regional patient concentrations."
p.font.size = Pt(18)
p.alignment = PP_ALIGN.CENTER

# Slide 8: Key Insights
slide8 = prs.slides.add_slide(prs.slide_layouts[1])
title8 = slide8.shapes.title
title8.text = "Key Insights & Observations"

content_shape8 = slide8.placeholders[1]
text_frame8 = content_shape8.text_frame

p = text_frame8.add_paragraph()
p.text = "Demographic Patterns"
p.font.bold = True
p.font.size = Pt(24)

p = text_frame8.add_paragraph()
p.text = "• Gender distribution shows balanced representation of males and females"
p.font.size = Pt(18)

p = text_frame8.add_paragraph()
p.text = "• Age distribution spans across all age groups, highlighting the chronic nature of genetic conditions"
p.font.size = Pt(18)

p = text_frame8.add_paragraph()
p.text = "• Geographic spread demonstrates the national reach of our clinic"
p.font.size = Pt(18)

p = text_frame8.add_paragraph()
p.text = ""
p.font.size = Pt(18)

p = text_frame8.add_paragraph()
p.text = "Clinical Significance"
p.font.bold = True
p.font.size = Pt(24)

p = text_frame8.add_paragraph()
p.text = "• High consanguinity rate reflects cultural practices in Egypt and increases risk of recessive disorders"
p.font.size = Pt(18)

p = text_frame8.add_paragraph()
p.text = "• Early-onset cases emphasize the importance of genetic screening programs"
p.font.size = Pt(18)

p = text_frame8.add_paragraph()
p.text = "• Need for continued expansion of genetic counseling services"
p.font.size = Pt(18)

# Slide 9: Conclusion
slide9 = prs.slides.add_slide(prs.slide_layouts[1])
title9 = slide9.shapes.title
title9.text = "Conclusion & Future Directions"

content_shape9 = slide9.placeholders[1]
text_frame9 = content_shape9.text_frame

p = text_frame9.add_paragraph()
p.text = "Our Role in Healthcare"
p.font.bold = True
p.font.size = Pt(24)

p = text_frame9.add_paragraph()
p.text = "• OGC serves a critical role in diagnosing and managing inherited eye conditions"
p.font.size = Pt(18)

p = text_frame9.add_paragraph()
p.text = "• Our diverse patient population reflects the importance of accessible genetic services"
p.font.size = Pt(18)

p = text_frame9.add_paragraph()
p.text = "• Continued data collection will improve our understanding of regional patterns"
p.font.size = Pt(18)

p = text_frame9.add_paragraph()
p.text = ""
p.font.size = Pt(18)

p = text_frame9.add_paragraph()
p.text = "Future Goals"
p.font.bold = True
p.font.size = Pt(24)

p = text_frame9.add_paragraph()
p.text = "• Expand genetic testing capabilities"
p.font.size = Pt(18)

p = text_frame9.add_paragraph()
p.text = "• Enhance collaborative research with international institutes"
p.font.size = Pt(18)

p = text_frame9.add_paragraph()
p.text = "• Increase public awareness about inherited eye conditions"
p.font.size = Pt(18)

# Save the presentation
prs.save('Ocular_Genetics_Clinic_Presentation.pptx')

print("Presentation created successfully as 'Ocular_Genetics_Clinic_Presentation.pptx'")