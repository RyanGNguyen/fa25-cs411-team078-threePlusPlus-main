import argparse
import json
import openmeteo_requests
import pandas as pd
import requests_cache
from retry_requests import retry
from typing import Dict, List
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

# Setup the Open-Meteo API client with cache and retry on error
cache_session = requests_cache.CachedSession('.cache', expire_after=3600)
retry_session = retry(cache_session, retries=5, backoff_factor=0.2)
openmeteo = openmeteo_requests.Client(session=retry_session)


def fetch_weather_data(latitude: float, longitude: float, start_date: str, end_date: str, retry_count: int = 3) -> Dict:
    """
    Fetch weather data for a specific location and date range with retry logic.
    
    Args:
        latitude: Latitude of the location
        longitude: Longitude of the location
        start_date: Start date in YYYY-MM-DD format
        end_date: End date in YYYY-MM-DD format
        retry_count: Number of retries on rate limit errors (default: 3)
    
    Returns:
        Dictionary with average temperature and humidity
    """
    url = "https://historical-forecast-api.open-meteo.com/v1/forecast"
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "start_date": start_date,
        "end_date": end_date,
        "hourly": ["temperature_2m", "relative_humidity_2m"],
    }
    
    for attempt in range(retry_count):
        try:
            responses = openmeteo.weather_api(url, params=params)
            response = responses[0]
            
            # Process hourly data
            hourly = response.Hourly()
            hourly_temperature_2m = hourly.Variables(0).ValuesAsNumpy()
            hourly_relative_humidity_2m = hourly.Variables(1).ValuesAsNumpy()
            
            # Calculate averages
            avg_temp = hourly_temperature_2m.mean()
            avg_humidity = hourly_relative_humidity_2m.mean()
            
            return {
                "avg_temperature": avg_temp,
                "avg_humidity": avg_humidity
            }
        except Exception as e:
            error_msg = str(e)
            # Check if it's a rate limit error
            if "Too many concurrent requests" in error_msg or "rate limit" in error_msg.lower():
                if attempt < retry_count - 1:
                    # Exponential backoff: wait longer with each retry
                    wait_time = (attempt + 1) * 2
                    time.sleep(wait_time)
                    continue
            # If not a rate limit error or last attempt, return None
            if attempt == retry_count - 1:
                print(f"Error fetching data for lat={latitude}, lon={longitude}: {e}")
            
    return {
        "avg_temperature": None,
        "avg_humidity": None
    }


def process_single_university(university: Dict, idx: int, total: int, request_delay: float = 0.05) -> Dict:
    """
    Process a single university and fetch weather data for Fall and Spring semesters.
    
    Args:
        university: Dictionary containing university data
        idx: Index of the university (for progress tracking)
        total: Total number of universities
        request_delay: Delay in seconds between API requests (default: 0.05)
    
    Returns:
        Dictionary with university name and weather averages
    """
    name = university.get("school.name", "Unknown")
    lat = university.get("location.lat")
    lon = university.get("location.lon")
    
    print(f"[{idx}/{total}] Processing: {name}")
    
    if lat is None or lon is None:
        print(f"  [{idx}] Skipping {name} - missing coordinates")
        return {
            "university_name": name,
            "fall_avg_temperature": None,
            "fall_avg_humidity": None,
            "spring_avg_temperature": None,
            "spring_avg_humidity": None
        }
    
    # Fetch Fall semester data (August 1 - December 31, 2024)
    fall_data = fetch_weather_data(lat, lon, "2024-08-01", "2024-12-31")
    
    # Small delay between requests to avoid rate limiting
    time.sleep(request_delay)
    
    # Fetch Spring semester data (January 1 - May 31, 2025)
    spring_data = fetch_weather_data(lat, lon, "2025-01-01", "2025-05-31")
    
    result = {
        "university_name": name,
        "fall_avg_temperature": fall_data["avg_temperature"],
        "fall_avg_humidity": fall_data["avg_humidity"],
        "spring_avg_temperature": spring_data["avg_temperature"],
        "spring_avg_humidity": spring_data["avg_humidity"]
    }
    
    if fall_data["avg_temperature"] is not None:
        print(f"  [{idx}] {name} - Fall: {fall_data['avg_temperature']:.2f}°C, {fall_data['avg_humidity']:.2f}% | Spring: {spring_data['avg_temperature']:.2f}°C, {spring_data['avg_humidity']:.2f}%")
    
    return result


def save_results_to_csv(results: List[Dict], output_file: str):
    """
    Save results to CSV file, sorted by university name.
    
    Args:
        results: List of result dictionaries
        output_file: Path to save the CSV file
    """
    df = pd.DataFrame(results)
    # Sort by university name for consistency
    df = df.sort_values('university_name').reset_index(drop=True)
    df.to_csv(output_file, index=False)


def load_university_lookup(input_file: str) -> Dict[str, Dict]:
    """
    Build a lookup dictionary for university data keyed by school name.
    
    Args:
        input_file: Path to the JSON file containing university data
    
    Returns:
        Dictionary mapping university names to their data dictionaries
    """
    with open(input_file, 'r') as f:
        universities = json.load(f)
    
    lookup = {}
    for university in universities:
        name = university.get("school.name")
        if not name:
            continue
        key = name.strip() if isinstance(name, str) else name
        if key:
            lookup[key] = university
    return lookup


def find_universities_with_missing_weather(csv_file: str) -> List[str]:
    """
    Identify universities in the weather CSV that are missing temperature or humidity data.
    
    Args:
        csv_file: Path to the CSV file containing weather data
    
    Returns:
        List of university names with incomplete weather information
    """
    df = pd.read_csv(csv_file)
    required_columns = [
        "fall_avg_temperature",
        "fall_avg_humidity",
        "spring_avg_temperature",
        "spring_avg_humidity",
    ]
    
    for column in required_columns:
        if column not in df.columns:
            raise ValueError(f"Missing expected column '{column}' in {csv_file}")
    
    missing_mask = df[required_columns].isna().any(axis=1)
    raw_missing_names = df.loc[missing_mask, "university_name"].dropna().tolist()
    
    missing_names = []
    for name in raw_missing_names:
        if isinstance(name, str):
            cleaned = name.strip()
        else:
            cleaned = name
        if cleaned:
            missing_names.append(cleaned)
    
    # Deduplicate while preserving order
    seen = set()
    deduped_missing = []
    for name in missing_names:
        if name not in seen:
            deduped_missing.append(name)
            seen.add(name)
    
    return deduped_missing


def retry_missing_weather_entries(
    input_file: str,
    csv_file: str,
    max_workers: int = 10,
    request_delay: float = 0.05
) -> None:
    """
    Re-run the weather API for universities with missing weather data and update the CSV.
    
    Args:
        input_file: Path to the JSON file containing university data
        csv_file: Path to the CSV file with existing weather data
        max_workers: Number of parallel workers to use when retrying (default: 10)
        request_delay: Delay between API requests for a single university (default: 0.05)
    """
    missing_names = find_universities_with_missing_weather(csv_file)
    
    if not missing_names:
        print(f"No missing weather entries found in {csv_file}.")
        return
    
    lookup = load_university_lookup(input_file)
    universities_to_process = []
    
    for name in missing_names:
        university = lookup.get(name)
        if university is None:
            print(f"  Skipping {name} - not found in {input_file}")
            continue
        universities_to_process.append(university)
    
    if not universities_to_process:
        print("No universities with missing data could be matched to the input file.")
        return
    
    print(f"\nReprocessing {len(universities_to_process)} universities with missing weather data...\n")
    
    results = []
    total = len(universities_to_process)
    
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        future_to_university = {
            executor.submit(process_single_university, university, idx, total, request_delay): university
            for idx, university in enumerate(universities_to_process, 1)
        }
        
        for future in as_completed(future_to_university):
            university = future_to_university[future]
            name = university.get("school.name", "Unknown")
            try:
                result = future.result()
                results.append(result)
            except Exception as e:
                print(f"  Error reprocessing {name}: {e}")
                results.append({
                    "university_name": name,
                    "fall_avg_temperature": None,
                    "fall_avg_humidity": None,
                    "spring_avg_temperature": None,
                    "spring_avg_humidity": None
                })
    
    if not results:
        print("No new results were produced during the retry process.")
        return
    
    df = pd.read_csv(csv_file)
    
    for result in results:
        name = result["university_name"]
        if isinstance(name, str):
            name = name.strip()
            result["university_name"] = name
        normalized_names = df["university_name"].apply(lambda val: val.strip() if isinstance(val, str) else val)
        mask = normalized_names == name
        
        if mask.any():
            df.loc[mask, "university_name"] = name
            df.loc[mask, ["fall_avg_temperature", "fall_avg_humidity", "spring_avg_temperature", "spring_avg_humidity"]] = [
                result["fall_avg_temperature"],
                result["fall_avg_humidity"],
                result["spring_avg_temperature"],
                result["spring_avg_humidity"],
            ]
        else:
            df = pd.concat([df, pd.DataFrame([result])], ignore_index=True)
    
    save_results_to_csv(df.to_dict(orient="records"), csv_file)
    print(f"Updated weather data for {len(results)} universities in {csv_file}.")


def parse_args() -> argparse.Namespace:
    """
    Parse command-line arguments for the weather processing script.
    """
    parser = argparse.ArgumentParser(description="Fetch or retry university weather data using the Open-Meteo API.")
    parser.add_argument(
        "--input-file",
        default="university_data.txt",
        help="Path to the university data JSON file (default: university_data.txt)",
    )
    parser.add_argument(
        "--output-file",
        default="university_weather_data.csv",
        help="Path to the output CSV file (default: university_weather_data.csv)",
    )
    parser.add_argument(
        "--max-workers",
        type=int,
        default=10,
        help="Number of parallel workers to use (default: 10)",
    )
    parser.add_argument(
        "--save-interval",
        type=int,
        default=50,
        help="Save progress after this many records when fetching fresh data (default: 50)",
    )
    parser.add_argument(
        "--request-delay",
        type=float,
        default=0.05,
        help="Delay in seconds between API requests for a single university (default: 0.05)",
    )
    parser.add_argument(
        "--retry-missing",
        action="store_true",
        help="Retry fetching weather data only for universities with missing entries in the CSV.",
    )
    return parser.parse_args()


def process_universities(input_file: str, output_file: str, max_workers: int = 50, save_interval: int = 50):
    """
    Process all universities and fetch weather data for Fall and Spring semesters in parallel.
    Saves progress to CSV every save_interval records.
    
    Args:
        input_file: Path to the JSON file containing university data
        output_file: Path to save the output CSV file
        max_workers: Number of parallel workers (default: 50)
        save_interval: Number of records to process before saving to CSV (default: 50)
    """
    # Load university data
    print(f"Loading university data from {input_file}...")
    with open(input_file, 'r') as f:
        universities = json.load(f)
    
    print(f"Found {len(universities)} universities")
    print(f"Processing with {max_workers} parallel workers...")
    print(f"Saving to CSV every {save_interval} records...\n")
    
    # Process universities in parallel
    results = []
    start_time = time.time()
    completed_count = 0
    
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        # Submit all tasks
        future_to_university = {
            executor.submit(process_single_university, university, idx, len(universities)): university
            for idx, university in enumerate(universities, 1)
        }
        
        # Collect results as they complete
        for future in as_completed(future_to_university):
            try:
                result = future.result()
                results.append(result)
                completed_count += 1
                
                # Save to CSV every save_interval records
                if completed_count % save_interval == 0:
                    print(f"\n💾 Saving progress: {completed_count}/{len(universities)} completed...")
                    save_results_to_csv(results, output_file)
                    elapsed = time.time() - start_time
                    avg_time = elapsed / completed_count
                    estimated_remaining = avg_time * (len(universities) - completed_count)
                    print(f"   Elapsed: {elapsed:.1f}s | Est. remaining: {estimated_remaining:.1f}s\n")
                    
            except Exception as e:
                university = future_to_university[future]
                name = university.get("school.name", "Unknown")
                print(f"  Error processing {name}: {e}")
                results.append({
                    "university_name": name,
                    "fall_avg_temperature": None,
                    "fall_avg_humidity": None,
                    "spring_avg_temperature": None,
                    "spring_avg_humidity": None
                })
                completed_count += 1
    
    elapsed_time = time.time() - start_time
    
    # Final save to CSV
    print(f"\n\n💾 Final save: Creating DataFrame and saving to {output_file}...")
    save_results_to_csv(results, output_file)
    
    df = pd.DataFrame(results)
    print(f"\n✅ Complete! Results saved to {output_file}")
    print(f"\nSummary:")
    print(f"  Total universities: {len(universities)}")
    print(f"  Successfully processed: {df['fall_avg_temperature'].notna().sum()}")
    print(f"  Processing time: {elapsed_time:.2f} seconds")
    print(f"  Average time per university: {elapsed_time/len(universities):.2f} seconds")
    print(f"\nFirst few rows:")
    print(df.head())


if __name__ == "__main__":
    args = parse_args()
    
    if args.retry_missing:
        retry_missing_weather_entries(
            input_file=args.input_file,
            csv_file=args.output_file,
            max_workers=args.max_workers,
            request_delay=args.request_delay,
        )
    else:
        # Default to the original full processing behavior
        process_universities(
            input_file=args.input_file,
            output_file=args.output_file,
            max_workers=args.max_workers,
            save_interval=args.save_interval,
        )
