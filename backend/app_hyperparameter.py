import os
import json
import pandas as pd

# Constants
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'model')
CRYPTOS = ['btc', 'eth', 'xrp', 'bnb', 'sol', 'doge']
MODEL_NAMES = {
    '1': 'LSTMx4',
    '2': 'CNNx4',
    '3': 'LSTM-CNNx3',
    '4': 'LSTMx2-CNNx2',
    '5': 'LSTM-CNNx3',
    '6': 'CNN-LSTMx3',
    '7': 'CNNx2-LSTMx2',
    '8': 'CNNx3-LSTM',
    '9': 'LSTM-CNN-LSTM-CNN',
    '10': 'CNN-LSTM-CNN-LSTM'
}

def generate_hyperparameter_summary():
    """Generates a CSV summary of hyperparameters for all models."""
    print("Generating hyperparameter summary...")
    
    summary_data = []
    
    for crypto in CRYPTOS:
        for model_num in range(1, 11):
            model_name = MODEL_NAMES.get(str(model_num), f"Model {model_num}")
        
            folder_name = f"{model_num}-{crypto}"
            folder_path = os.path.join(MODEL_DIR, folder_name)
            
            # Load params
            params_file = f"{model_num}_{crypto}_best_params.json"
            params_path = os.path.join(folder_path, params_file)
            
            if os.path.exists(params_path):
                try:
                    with open(params_path, 'r') as f:
                        params = json.load(f)
                        
                    # Flatten the params dictionary and add model info
                    row = {
                        'Crypto': crypto.upper(),
                        'Model Number': model_num,
                        'Model Name': model_name,
                    }
                    
                    # Add all parameters from the JSON file
                    # We iterate to handle potentially different sets of params
                    for key, value in params.items():
                        row[key] = value
                        
                    summary_data.append(row)
                    
                except Exception as e:
                    print(f"  Error reading {params_path}: {e}")
            else:
                print(f"  Warning: Parameters file not found for {model_num}-{crypto}")
                
    # Create DataFrame
    df = pd.DataFrame(summary_data)
    
    # Sort for better readability
    if not df.empty:
        # df = df.sort_values(by=['Model Number', 'Crypto'])
        
        # Save to CSV
        output_file = os.path.join(os.path.dirname(__file__), 'hyperparameter_summary.csv')
        df.to_csv(output_file, index=False)
        print(f"Successfully generated summary at: {output_file}")
        print(f"Total records: {len(df)}")
        print(df.head())
    else:
        print("No data found to generate summary.")

if __name__ == "__main__":
    generate_hyperparameter_summary()
