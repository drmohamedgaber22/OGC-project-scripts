import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns

def create_within_age_group_percentage_chart():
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
    
    # Calculate percentages within each age group (stacked format)
    grouped_percentage = grouped_data.div(grouped_data.sum(axis=1), axis=0) * 100
    
    print("Percentage within each age group:")
    print(grouped_percentage.round(2))
    
    # Calculate total percentages for each gender across all age groups
    total_counts = df_clean['Gender'].value_counts()
    total_females = total_counts['Female']
    total_males = total_counts['Male']
    grand_total = total_females + total_males
    
    print(f"\nTotal female patients: {total_females} ({total_females/grand_total*100:.1f}%)")
    print(f"Total male patients: {total_males} ({total_males/grand_total*100:.1f}%)")
    
    # Create the stacked bar chart with percentages within each age group
    plt.style.use('seaborn-v0_8-whitegrid')
    fig, ax = plt.subplots(figsize=(14, 8))
    
    # Create the stacked bar chart
    bars = grouped_percentage.plot(kind='bar', stacked=True, ax=ax, 
                             color=['#4C72B0', '#DD8452'], width=0.7)
    
    # Customize the chart
    ax.set_title('Gender Distribution Within Each Age Group (100% Stacked)', 
                 fontsize=16, fontweight='bold', pad=20)
    ax.set_xlabel('Age Groups', fontsize=12, fontweight='bold')
    ax.set_ylabel('Percentage Within Age Group (%)', fontsize=12, fontweight='bold')
    ax.legend(title='Gender', title_fontsize=12, fontsize=11, loc='upper right')
    
    # Format y-axis to show percentage
    ax.yaxis.set_major_formatter(plt.FuncFormatter(lambda y, _: f'{y:.0f}%'))
    
    # Add percentage labels on the bars
    for i, (age_group, row) in enumerate(grouped_percentage.iterrows()):
        cumulative_height = 0
        
        for j, (gender, value) in enumerate(row.items()):
            if not pd.isna(value) and value > 0:  # Only label non-zero bars
                height = value
                # Only show label if the percentage is large enough to be readable
                if height > 5:
                    ax.text(i, cumulative_height + height/2., f'{height:.1f}%', 
                           ha='center', va='center', fontsize=9, fontweight='bold',
                           color='white' if height > 25 else 'black')
                cumulative_height += height
    
    # Rotate x-axis labels
    plt.xticks(rotation=45, ha="right", fontsize=10)
    plt.yticks(fontsize=10)
    plt.tight_layout()
    
    # Save the chart in high resolution
    plt.savefig('age_group_gender_percentage_stacked.png', dpi=300, bbox_inches='tight', 
                facecolor='white', edgecolor='none')
    print("\nWithin-age-group percentage chart saved as 'age_group_gender_percentage_stacked.png'")
    
    # Also save as PDF for higher quality
    plt.savefig('age_group_gender_percentage_stacked.pdf', bbox_inches='tight', 
                facecolor='white', edgecolor='none')
    print("Within-age-group percentage chart also saved as 'age_group_gender_percentage_stacked.pdf'")
    
    plt.show()

if __name__ == "__main__":
    create_within_age_group_percentage_chart()