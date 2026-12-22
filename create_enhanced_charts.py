import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns

def create_improved_age_sex_chart():
    # Load the CSV file
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    
    # Clean the data
    df_clean = df[(df['Age'] != '#NUM!') & (pd.notna(df['Age']))]
    df_clean.loc[:, 'Age'] = pd.to_numeric(df_clean['Age'], errors='coerce')
    df_clean = df_clean[pd.notna(df_clean['Age'])]
    df_clean = df_clean[pd.notna(df_clean['Sex'])]
    
    # Define age groups
    age_bins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]
    age_labels = ['0-4', '5-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-39',
                  '40-44', '45-49', '50-54', '55-59', '60-64', '65-69', '70-74', '75+']
    
    df_clean['AgeGroup'] = pd.cut(df_clean['Age'], bins=age_bins, labels=age_labels, right=False)
    grouped_data = df_clean.groupby(['AgeGroup', 'Sex']).size().unstack(fill_value=0)
    
    # Set up the plot with a professional style
    plt.style.use('seaborn-v0_8-whitegrid')
    fig, ax = plt.subplots(figsize=(14, 8))
    
    # Create the stacked bar chart
    bars = grouped_data.plot(kind='bar', stacked=True, ax=ax, 
                             color=['#4C72B0', '#DD8452'], width=0.7)
    
    # Customize the chart
    ax.set_title('Age and Sex Distribution of Ocular Genetics Clinic Patients', 
                 fontsize=16, fontweight='bold', pad=20)
    ax.set_xlabel('Age Groups', fontsize=12, fontweight='bold')
    ax.set_ylabel('Number of Patients', fontsize=12, fontweight='bold')
    ax.legend(title='Sex', title_fontsize=12, fontsize=11, loc='upper right')
    
    # Add value labels on the bars
    for i, (age_group, row) in enumerate(grouped_data.iterrows()):
        total = row.sum()
        cumulative_height = 0
        
        for j, (sex, value) in enumerate(row.items()):
            if value > 0:  # Only label non-zero bars
                height = value
                ax.text(i, cumulative_height + height/2., f'{int(value)}', 
                       ha='center', va='center', fontsize=9, fontweight='bold',
                       color='white' if height > 5 else 'black')
                cumulative_height += height
    
    # Rotate x-axis labels
    plt.xticks(rotation=45, ha="right", fontsize=10)
    plt.yticks(fontsize=10)
    plt.tight_layout()
    
    # Save the chart in high resolution
    plt.savefig('age_sex_distribution_enhanced.png', dpi=300, bbox_inches='tight', 
                facecolor='white', edgecolor='none')
    print("\nEnhanced chart saved as 'age_sex_distribution_enhanced.png'")
    
    # Also save as PDF for higher quality
    plt.savefig('age_sex_distribution_enhanced.pdf', bbox_inches='tight', 
                facecolor='white', edgecolor='none')
    print("Chart also saved as 'age_sex_distribution_enhanced.pdf'")
    
    plt.show()

def create_alternative_chart():
    """
    Creates an alternative chart type that might be more suitable for certain presentations
    """
    import plotly.graph_objects as go
    from plotly.offline import plot
    
    # Load and clean data as before
    df = pd.read_csv('Ocular genetics clinic - Master.csv')
    df_clean = df[(df['Age'] != '#NUM!') & (pd.notna(df['Age']))]
    df_clean.loc[:, 'Age'] = pd.to_numeric(df_clean['Age'], errors='coerce')
    df_clean = df_clean[pd.notna(df_clean['Age'])]
    df_clean = df_clean[pd.notna(df_clean['Sex'])]
    
    age_bins = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]
    age_labels = ['0-4', '5-9', '10-14', '15-19', '20-24', '25-29', '30-34', '35-39',
                  '40-44', '45-49', '50-54', '55-59', '60-64', '65-69', '70-74', '75+']
    
    df_clean['AgeGroup'] = pd.cut(df_clean['Age'], bins=age_bins, labels=age_labels, right=False)
    grouped_data = df_clean.groupby(['AgeGroup', 'Sex']).size().unstack(fill_value=0)
    
    # Create Plotly figure
    fig = go.Figure(data=[
        go.Bar(name='Female', x=grouped_data.index, y=grouped_data['Female'], 
               marker_color='#4C72B0'),
        go.Bar(name='Male', x=grouped_data.index, y=grouped_data['Male'],
               marker_color='#DD8452')
    ])
    
    # Update layout
    fig.update_layout(
        title={
            'text': "Age and Sex Distribution of Ocular Genetics Clinic Patients",
            'x': 0.5,
            'xanchor': 'center',
            'font': {'size': 16, 'family': 'Arial, sans-serif'}
        },
        xaxis_title="Age Groups",
        yaxis_title="Number of Patients",
        barmode='stack',
        font=dict(size=12),
        legend=dict(
            orientation="h",
            yanchor="bottom",
            y=1.02,
            xanchor="right",
            x=1
        ),
        width=800,
        height=600
    )
    
    # Save as HTML for interactive viewing
    plot(fig, filename='age_sex_interactive.html', auto_open=False)
    print("Interactive HTML chart saved as 'age_sex_interactive.html'")
    
    # Return the figure for further use
    return fig

if __name__ == "__main__":
    create_improved_age_sex_chart()
    interactive_fig = create_alternative_chart()