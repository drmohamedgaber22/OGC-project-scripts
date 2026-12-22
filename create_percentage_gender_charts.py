import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns

def create_percentage_age_gender_chart():
    # Load the CSV file
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    
    # Clean the data
    df_clean = df[(df['Age'] != '#NUM!') & (pd.notna(df['Age']))]
    df_clean.loc[:, 'Age'] = pd.to_numeric(df_clean['Age'], errors='coerce')
    df_clean = df_clean[pd.notna(df_clean['Age'])]
    df_clean = df_clean[pd.notna(df_clean['Sex'])]
    
    # Change column header to gender
    df_clean.rename(columns={'Sex': 'Gender'}, inplace=True)
    
    # Define age groups
    age_bins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]
    age_labels = ['0-4', '5-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-39',
                  '40-44', '45-49', '50-54', '55-59', '60-64', '65-69', '70-74', '75+']
    
    df_clean['AgeGroup'] = pd.cut(df_clean['Age'], bins=age_bins, labels=age_labels, right=False)
    
    # Count occurrences by Gender and AgeGroup
    grouped_data = df_clean.groupby(['AgeGroup', 'Gender']).size().unstack(fill_value=0)
    
    # Calculate percentages relative to the total number of patients
    total_patients = len(df_clean)
    grouped_percentage = grouped_data.div(total_patients) * 100
    
    print("Percentage of total patients by age group and gender:")
    print(grouped_percentage.round(2))
    
    # Calculate total percentages for each gender across all age groups
    total_counts = df_clean['Gender'].value_counts()
    total_females = total_counts['Female']
    total_males = total_counts['Male']
    
    print(f"\nTotal female patients: {total_females} ({total_females/total_patients*100:.1f}%)")
    print(f"Total male patients: {total_males} ({total_males/total_patients*100:.1f}%)")
    
    # Create the grouped bar chart showing percentage of total patients
    plt.style.use('seaborn-v0_8-whitegrid')
    fig, ax = plt.subplots(figsize=(14, 8))
    
    # Create the grouped bar chart (not stacked)
    bars = grouped_percentage.plot(kind='bar', ax=ax, 
                                   color=['#4C72B0', '#DD8452'], width=0.8)
    
    # Customize the chart
    ax.set_title('Age and Gender Distribution of Ocular Genetics Clinic Patients (Percent of Total)', 
                 fontsize=16, fontweight='bold', pad=20)
    ax.set_xlabel('Age Groups', fontsize=12, fontweight='bold')
    ax.set_ylabel('Percentage of Total Patients (%)', fontsize=12, fontweight='bold')
    ax.legend(title='Gender', title_fontsize=12, fontsize=11, loc='upper right')
    
    # Format y-axis to show percentage
    ax.yaxis.set_major_formatter(plt.FuncFormatter(lambda y, _: f'{y:.1f}%'))
    
    # Add percentage labels on the bars
    for i, (age_group, row) in enumerate(grouped_percentage.iterrows()):
        for j, (gender, value) in enumerate(row.items()):
            if not pd.isna(value) and value > 0:  # Only label non-zero bars
                ax.text(i, value + 0.2, f'{value:.1f}%', 
                       ha='center', va='bottom', fontsize=8.5, fontweight='bold',
                       color='black')
    
    # Rotate x-axis labels
    plt.xticks(rotation=45, ha="right", fontsize=10)
    plt.yticks(fontsize=10)
    plt.tight_layout()
    
    # Save the chart in high resolution
    plt.savefig('age_gender_percentage_distribution.png', dpi=300, bbox_inches='tight', 
                facecolor='white', edgecolor='none')
    print("\nPercentage chart saved as 'age_gender_percentage_distribution.png'")
    
    # Also save as PDF for higher quality
    plt.savefig('age_gender_percentage_distribution.pdf', bbox_inches='tight', 
                facecolor='white', edgecolor='none')
    print("Percentage chart also saved as 'age_gender_percentage_distribution.pdf'")
    
    plt.show()

def create_gender_percentage_chart():
    """
    Create a chart showing the percentage distribution by gender across all age groups
    """
    import plotly.graph_objects as go
    from plotly.offline import plot
    
    # Load and clean data as before
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    df_clean = df[(df['Age'] != '#NUM!') & (pd.notna(df['Age']))]
    df_clean.loc[:, 'Age'] = pd.to_numeric(df_clean['Age'], errors='coerce')
    df_clean = df_clean[pd.notna(df_clean['Age'])]
    df_clean = df_clean[pd.notna(df_clean['Sex'])]
    
    # Rename column to gender
    df_clean.rename(columns={'Sex': 'Gender'}, inplace=True)
    
    # Calculate total percentages for each gender
    total_counts = df_clean['Gender'].value_counts()
    total_females = total_counts['Female']
    total_males = total_counts['Male']
    grand_total = total_females + total_males
    
    gender_percentages = {
        'Female': (total_females / grand_total) * 100,
        'Male': (total_males / grand_total) * 100
    }
    
    # Create a pie chart for gender distribution
    fig = go.Figure(data=[go.Pie(
        labels=list(gender_percentages.keys()), 
        values=list(gender_percentages.values()),
        hole=0.3,  # Creates a donut chart
        marker_colors=['#4C72B0', '#DD8452'],
        texttemplate='%{label}<br>%{value:.1f}%<br>(%{customdata})',
        textinfo='none',  # All text is in the template
        customdata=[total_females, total_males]  # Actual counts as custom data
    )])
    
    fig.update_layout(
        title={
            'text': "Gender Distribution of Ocular Genetics Clinic Patients",
            'x': 0.5,
            'xanchor': 'center',
            'font': {'size': 16, 'family': 'Arial, sans-serif'}
        },
        font=dict(size=12),
        width=600,
        height=600
    )
    
    plot(fig, filename='gender_percentage_distribution.html', auto_open=False)
    print("Gender percentage pie chart saved as 'gender_percentage_distribution.html'")
    
    return fig

if __name__ == "__main__":
    create_percentage_age_gender_chart()
    create_gender_percentage_chart()