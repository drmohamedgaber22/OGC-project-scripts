import pandas as pd
import matplotlib.pyplot as plt
import numpy as np

def create_age_sex_chart():
    # Load the CSV file
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    
    # Clean the data
    # Remove rows where Age is '#NUM!' or NaN
    df_clean = df[(df['Age'] != '#NUM!') & (pd.notna(df['Age']))]
    
    # Convert Age to numeric (in case it's stored as string)
    df_clean.loc[:, 'Age'] = pd.to_numeric(df_clean['Age'], errors='coerce')
    
    # Remove any remaining NaN values after conversion
    df_clean = df_clean[pd.notna(df_clean['Age'])]
    
    # Remove rows where Sex is NaN
    df_clean = df_clean[pd.notna(df_clean['Sex'])]
    
    print(f"Original dataset size: {len(df)}")
    print(f"After cleaning (removing invalid ages and missing sexes): {len(df_clean)}")
    
    # Define age groups (we'll use decades for easier visualization)
    age_bins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]
    age_labels = ['0-4', '5-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-39',
                  '40-44', '45-49', '50-54', '55-59', '60-64', '65-69', '70-74', '75+']
    
    # Categorize ages into groups
    df_clean['AgeGroup'] = pd.cut(df_clean['Age'], bins=age_bins, labels=age_labels, right=False)
    
    # Count occurrences by Sex and AgeGroup
    grouped_data = df_clean.groupby(['AgeGroup', 'Sex']).size().unstack(fill_value=0)
    
    print("\nGrouped data:")
    print(grouped_data)
    
    # Create the stacked bar chart
    fig, ax = plt.subplots(figsize=(12, 8))
    
    # Create the stacked bar chart
    grouped_data.plot(kind='bar', stacked=True, ax=ax, color=['skyblue', 'lightcoral'])
    
    # Customize the chart
    ax.set_title('Age and Sex Distribution of Ocular Genetics Patients', fontsize=16, fontweight='bold')
    ax.set_xlabel('Age Groups', fontsize=12)
    ax.set_ylabel('Number of Patients', fontsize=12)
    ax.legend(title='Sex', loc='upper right')
    
    # Rotate x-axis labels for better readability
    plt.xticks(rotation=45, ha="right")
    plt.tight_layout()
    
    # Save the chart
    plt.savefig('age_sex_distribution.png', dpi=300, bbox_inches='tight')
    print("\nChart saved as 'age_sex_distribution.png'")
    
    # Show the chart
    plt.show()

if __name__ == "__main__":
    create_age_sex_chart()