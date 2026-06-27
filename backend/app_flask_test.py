import requests
import pandas as pd
import numpy as np
import yfinance as yf
from datetime import datetime, timedelta
import time
import sys

# Configuration
API_URL = "http://localhost:5001/predict"
CRYPTOS = ['btc', 'eth', 'xrp', 'bnb', 'sol', 'doge']
# Running for all models 1-10
MODELS = list(map(str, range(1, 11)))

# Test Period
START_DATE = "2025-12-05"
END_DATE = "2025-12-11"

def get_actual_price(ticker, date_str):
    """
    Fetch the actual Close price for a specific date using yfinance.
    We need the price for the day AFTER the prediction date.
    """
    try:
        # yfinance download is exclusive on end date.
        # To get data for "2025-12-07", we ask for start="2025-12-07", end="2025-12-08"
        target_date = datetime.strptime(date_str, "%Y-%m-%d")
        next_day = target_date + timedelta(days=1)
        
        start_str = target_date.strftime("%Y-%m-%d")
        end_str = next_day.strftime("%Y-%m-%d")
        
        df = yf.download(ticker, start=start_str, end=end_str, progress=False)
        if not df.empty:
            return float(df['Close'].iloc[0])
        return None
    except Exception as e:
        print(f"Error fetching actual price for {ticker} on {date_str}: {e}")
        return None

def run_tests():
    print("="*60)
    print(f"Running Validation Tests: {START_DATE} to {END_DATE}")
    print("="*60)
    
    results = []
    detailed_results = []
    
    # Generate date range
    start = datetime.strptime(START_DATE, "%Y-%m-%d")
    end = datetime.strptime(END_DATE, "%Y-%m-%d")
    date_range = []
    curr = start
    while curr <= end:
        date_range.append(curr.strftime("%Y-%m-%d"))
        curr += timedelta(days=1)
        
    total_tests = len(MODELS) * len(CRYPTOS) * len(date_range)
    current_test = 0
    
    for crypto in CRYPTOS:
        for model in MODELS:
            print(f"\nTesting Model {model} for {crypto.upper()}...")
            
            # Temporary list to hold detailed results for this specific model+crypto
            current_crypto_detailed = []

            crypto_results = {
                'actuals': [],
                'predictions': [],
                'response_times': [],
                'inference_times': []
            }
            
            for date_str in date_range:
                try:
                    current_test += 1
                    # Progress indicator
                    sys.stdout.write(f"\rProgress: {current_test}/{total_tests} ({current_test/total_tests*100:.1f}%)")
                    sys.stdout.flush()
                    
                    # 1. API Call (Prediction for NEXT day based on data UP TO date_str)
                    start_time = time.time()
                    response = requests.get(
                        API_URL, 
                        params={
                            "crypto": crypto, 
                            "model": model, 
                            "end_date": date_str,
                            "period": "200d" # Ensure enough back history
                        }
                    )
                    end_time = time.time()
                    response_time_ms = (end_time - start_time) * 1000
                    
                    if response.status_code == 200:
                        data = response.json()
                        predicted = data['predicted_price']
                        inference_time = data.get('inference_time_ms', 0)
                        ticker = data['ticker']
                        
                        # 2. Get Actual Data for the TARGET day (Day + 1)
                        # If we predict using data up to Dec 6, we are predicting price for Dec 7.
                        # So we need Actual price of Dec 7.
                        pred_date = datetime.strptime(date_str, "%Y-%m-%d") + timedelta(days=1)
                        pred_date_str = pred_date.strftime("%Y-%m-%d")
                        
                        actual = get_actual_price(ticker, pred_date_str)
                        
                        if actual is not None:
                            # Store basic info for now, add metrics later
                            current_crypto_detailed.append({
                                'Model': model,
                                'Crypto': crypto.upper(),
                                'Date': date_str,
                                'Predicted Date': pred_date_str,
                                'Actual': actual,
                                'Predicted': predicted,
                                'Difference': predicted - actual,
                                'Difference %': ((predicted - actual) / actual) * 100,
                                'Abs Percentage Error': abs((predicted - actual) / actual) * 100,
                                'Response Time (ms)': response_time_ms,
                                'Inference Time (ms)': inference_time
                            })
                            
                            # Add to crypto accumulation for aggregate metrics
                            crypto_results['predictions'].append(predicted)
                            crypto_results['actuals'].append(actual)
                            crypto_results['response_times'].append(response_time_ms)
                            crypto_results['inference_times'].append(inference_time)
                            
                except Exception as e:
                    print(f"\nError on {date_str}: {e}")
                    
            # Calculate metrics for this Model+Crypto combination
            if crypto_results['actuals']:
                actuals = np.array(crypto_results['actuals'])
                preds = np.array(crypto_results['predictions'])
                
                mae = np.mean(np.abs(actuals - preds))
                rmse = np.sqrt(np.mean((actuals - preds)**2))
                mape = np.mean(np.abs((actuals - preds) / actuals)) * 100
                
                # R2 Score
                ss_res = np.sum((actuals - preds) ** 2)
                ss_tot = np.sum((actuals - np.mean(actuals)) ** 2)
                r2 = 1 - (ss_res / ss_tot) if ss_tot != 0 else 0
                
                avg_response = np.mean(crypto_results['response_times'])
                avg_inference = np.mean(crypto_results['inference_times'])
                
                # Add these metrics to every detailed row for this group
                for row in current_crypto_detailed:
                    row['Group MAE'] = mae
                    row['Group RMSE'] = rmse
                    row['Group MAPE'] = mape
                    row['Group R2'] = r2
                
                # Add to main lists
                detailed_results.extend(current_crypto_detailed)
                
                results.append({
                    'Model': model,
                    'Crypto': crypto.upper(),
                    'MAE': mae,
                    'RMSE': rmse,
                    'MAPE': mape,
                    'R2': r2,
                    'Avg Response (ms)': avg_response,
                    'Avg Inference (ms)': avg_inference
                })

    # Output Final Report
    print("\n\n" + "="*80)
    print("FINAL TEST RESULTS (2025-12-06 to 2025-12-12)")
    print("="*80)
    
    # Save Detailed Results (per day)
    df_detailed = pd.DataFrame(detailed_results)
    if not df_detailed.empty:
        detailed_csv = "test_results_detailed.csv"
        df_detailed.to_csv(detailed_csv, index=False)
        print(f"Detailed results saved to {detailed_csv}")
    
    # Save Summary Results (per model)
    df_results = pd.DataFrame(results)
    if not df_results.empty:
        # Sort by R2 descending - REMOVED to follow user requested order (Crypto -> Model)
        # df_results = df_results.sort_values(by='R2', ascending=False)
        
        # Print formatted table
        print(df_results.to_string(index=False, float_format=lambda x: "{:.4f}".format(x)))
        
        # Save to CSV
        csv_filename = "test_results_summary.csv"
        df_results.to_csv(csv_filename, index=False)
        print(f"\nSummary results saved to {csv_filename}")
        
        print("\nSummary Statistics:")
        print(f"Average R2: {df_results['R2'].mean():.4f}")
        print(f"Average RMSE: {df_results['RMSE'].mean():.4f}")
        print(f"Average MAPE: {df_results['MAPE'].mean():.4f}%")
        print(f"Average Response Time: {df_results['Avg Response (ms)'].mean():.2f} ms")
        print(f"Average Inference Time: {df_results['Avg Inference (ms)'].mean():.2f} ms")
    else:
        print("No results generated. Check connection to Flask API or data availability.")

if __name__ == "__main__":
    run_tests()
