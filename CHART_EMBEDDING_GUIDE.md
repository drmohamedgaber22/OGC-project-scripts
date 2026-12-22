# Ocular Genetics Clinic - Age and Gender Distribution Analysis

## Overview
This project analyzes the age and gender distribution of patients in the Ocular Genetics Clinic dataset. We've created both static and interactive visualizations to represent this data effectively, including both count-based and percentage-based charts.

## Files Created

### 1. Count-Based Static Charts
- `age_sex_distribution.png` - Basic stacked bar chart showing age groups and sex distribution
- `age_sex_distribution_enhanced.png` - Enhanced version with better styling and value labels
- `age_sex_distribution_enhanced.pdf` - High-quality PDF version for professional presentations

### 2. Percentage-Based Static Charts (by total patients)
- `age_gender_percentage_distribution.png` - Grouped bar chart showing age groups and gender as percentage of total patients
- `age_gender_percentage_distribution.pdf` - High-quality PDF version of the percentage chart

### 3. Percentage-Based Static Charts (within age groups)
- `age_group_gender_percentage_stacked.png` - 100% stacked bar chart showing gender percentage within each age group
- `age_group_gender_percentage_stacked.pdf` - High-quality PDF version of the within-age-group percentage chart

### 4. Interactive Charts
- `age_sex_interactive.html` - Interactive Plotly chart (count-based) that can be opened in a web browser
- `gender_percentage_distribution.html` - Interactive pie chart showing gender distribution as percentage

## Data Summary
- Original dataset: 761 patient records
- After cleaning (removing invalid ages and missing genders): 496 patient records
- Age groups: 0-4, 5-9, 10-14, 15-19, 20-24, 25-29, 30-34, 35-39, 40-44, 45-49, 50-54, 55-59, 60-64, 65-69, 70-74, 75+
- Gender distribution: 227 Females (45.8%), 269 Males (54.2%)

## Chart Types Explained

### Count-Based Charts (`age_sex_distribution*`)
- Show the actual number of patients in each age group by gender
- Useful for understanding the scale of patient populations
- Stacked bar format shows both totals and gender breakdowns

### Percentage-Based Charts (`age_gender_percentage_distribution*`)
- Show the percentage of total patients in each age group by gender
- Bars are grouped, not stacked, for clearer comparison between genders
- Better for understanding proportional representation across age groups

## Embedding Charts in PowerPoint

### Option 1: Static Images (Simplest)
1. Insert the PNG or PDF files directly into PowerPoint slides
2. Use "Insert" → "Pictures" → "This Device" to select the chart files
3. Resize as needed while maintaining quality (especially for PDF)

### Option 2: Interactive Chart (Advanced)
1. **Web Browser Method**:
   - Open the HTML file in a web browser during your presentation
   - Use a dual-monitor setup to show the interactive chart
   - Advantages: Fully interactive with hover effects and zoom
   - Disadvantages: Requires browser window management

2. **PowerPoint Online/365**:
   - Some versions support embedding web content using "Insert" → "Web Browser"
   - This allows direct embedding of the HTML chart
   - Not available in all PowerPoint versions

3. **Screencast/Recording**:
   - Record interaction with the HTML chart as a video
   - Embed the video in PowerPoint
   - Allows you to show interactions without real-time browser

4. **PowerPoint Add-ins**:
   - Use "Tell Me" feature to search for chart add-ins
   - Tools like Office Timeline, ChartExpo, or Klipfolio can create interactive charts
   - May require additional licensing

## Recommendations

### For Clinical Presentations
- Use the enhanced PNG or PDF count-based charts for most clinical presentations
- These are stable, professional, and will display consistently across different systems
- The value labels help provide precise numbers during presentation

### For Research Presentations
- Consider using the percentage-based charts to show proportional representation
- The interactive HTML chart can be used for live presentations to allow dynamic exploration
- Allows for highlighting specific age groups or patient patterns

### For Publication-Ready Materials
- Use the PDF versions for manuscripts or high-quality print materials
- Vector format ensures no quality loss when resizing

## Technical Details

The analysis was performed using:
- Python with pandas for data processing
- Matplotlib and Seaborn for static visualization
- Plotly for interactive visualization
- Nix package manager for environment consistency

## Future Enhancements

Potential improvements to consider:
1. Adding statistical annotations (confidence intervals, p-values)
2. Creating dynamic age groupings based on presentation needs
3. Adding diagnosis breakdown by age and gender
4. Creating animated transitions between different groupings
5. Developing a dashboard-style interface with filtering options

## Conclusion

We've successfully created both static and interactive visualizations of the age and gender distribution of ocular genetics patients. The static charts (both count-based and percentage-based) are ready for immediate PowerPoint embedding, while the interactive charts provide additional functionality for live presentations.