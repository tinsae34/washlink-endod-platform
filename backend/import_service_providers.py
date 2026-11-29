"""
Script to import service providers from the Excel file (service_provider_list.xlsx)
and POST them to the API endpoint.
"""
import csv
import json
import os
import requests
import re
import argparse
from datetime import datetime, date
from typing import Dict, List, Optional
import sys

# Try to import pandas
try:
    import pandas as pd
    HAS_PANDAS = True
except ImportError:
    print("Error: pandas is required. Install it with: pip install pandas openpyxl")
    HAS_PANDAS = False
    pd = None

# API Configuration
BASE_URL = "http://localhost:8000"
API_V1_STR = "/api/v1"  # Adjust if different
PROVIDERS_ENDPOINT = f"{BASE_URL}{API_V1_STR}/providers"

# Default values for missing required fields
DEFAULT_LATITUDE = 9.1450  # Addis Ababa approximate
DEFAULT_LONGITUDE = 38.7617
DEFAULT_ADDRESS = "Addis Ababa, Ethiopia"
DEFAULT_NEARBY_CONDOMINUM = "Unknown"
DEFAULT_SERVICE_RADIUS = 10.0

def parse_name(full_name: str) -> tuple[str, str, str]:
    """Parse full name into first, middle, and last name."""
    if not full_name or full_name.strip() == "":
        return ("Unknown", "", "")
    
    # Remove extra whitespace
    full_name = " ".join(full_name.split())
    
    # Split by spaces
    parts = full_name.split()
    
    if len(parts) == 1:
        return (parts[0], "", "")
    elif len(parts) == 2:
        return (parts[0], "", parts[1])
    else:
        # First name, middle name(s), last name
        first = parts[0]
        last = parts[-1]
        middle = " ".join(parts[1:-1]) if len(parts) > 2 else ""
        return (first, middle, last)

def clean_phone_number(phone: str) -> Optional[int]:
    """Clean and convert phone number to integer."""
    if not phone or phone.strip() == "":
        return None
    
    # Remove all non-digit characters
    cleaned = re.sub(r'\D', '', phone.strip())
    
    # Handle Ethiopian phone numbers (remove leading 0 if present, or add country code)
    if cleaned.startswith('0'):
        cleaned = cleaned[1:]
    
    # Ensure it's a valid number
    if len(cleaned) < 9:
        return None
    
    try:
        return int(cleaned)
    except ValueError:
        return None

def generate_email(phone_number: int, first_name: str, last_name: str) -> str:
    """Generate a unique email address from phone number and name."""
    # Clean name for email
    first_clean = re.sub(r'[^a-zA-Z]', '', first_name.lower())[:10]
    last_clean = re.sub(r'[^a-zA-Z]', '', last_name.lower())[:10]
    
    if not first_clean:
        first_clean = "user"
    if not last_clean:
        last_clean = "provider"
    
    # Use a valid domain (not .local which is reserved)
    return f"{first_clean}.{last_clean}{phone_number}@washlink.test"

def calculate_date_of_birth(age: str) -> date:
    """Calculate date of birth from age."""
    try:
        age_int = int(age.strip())
        # Assume current year is 2024, calculate birth year
        birth_year = 2024 - age_int
        # Use January 1st as default
        return date(birth_year, 1, 1)
    except (ValueError, TypeError):
        # Default to 25 years old if age is invalid
        return date(1999, 1, 1)

def parse_excel_file(file_path: str) -> List[Dict]:
    """Parse the Excel file and extract service provider data."""
    if not HAS_PANDAS:
        print("Error: pandas is not available")
        return []
    
    providers = []
    
    try:
        # Read Excel file - skip first few rows if they are headers
        # Try reading with different header rows
        df = None
        last_error = None
        for header_row in [0, 1, 2, 7, 8]:
            try:
                df = pd.read_excel(file_path, header=header_row, engine='openpyxl')
                if len(df) > 0 and len(df.columns) > 5:
                    print(f"Successfully read Excel file with header row {header_row}")
                    # Print column names safely (handle Unicode)
                    try:
                        cols_preview = [str(c) for c in list(df.columns)[:10]]
                        print(f"Columns found: {cols_preview}")
                    except:
                        print(f"Columns found: {len(df.columns)} columns")
                    break
            except Exception as e:
                last_error = str(e)
                continue
        
        if df is None or len(df) == 0:
            print(f"Error: Could not read Excel file or file is empty")
            if last_error:
                print(f"Last error: {last_error}")
            # Try reading without specifying header to see what we get
            try:
                test_df = pd.read_excel(file_path, header=None, engine='openpyxl', nrows=10)
                print(f"Test read - Shape: {test_df.shape}, First few rows:")
                print(test_df.head())
            except Exception as e:
                print(f"Test read also failed: {str(e)}")
            return providers
        
        # Print column names for debugging
        print(f"Total rows: {len(df)}")
        try:
            print(f"Columns: {[str(c) for c in list(df.columns)]}")
        except:
            print(f"Columns: {len(df.columns)} columns")
        
        # Try to identify columns by name or position
        # Common column names might be in different languages
        name_col = None
        phone_col = None
        gender_col = None
        age_col = None
        education_col = None
        business_col = None
        
        # Try to find columns by name (case-insensitive)
        for col in df.columns:
            col_lower = str(col).lower()
            if 'name' in col_lower or 'ስም' in str(col):
                name_col = col
            elif 'phone' in col_lower or 'ስልክ' in str(col) or 'tel' in col_lower:
                phone_col = col
            elif 'gender' in col_lower or 'ፆታ' in str(col) or 'sex' in col_lower:
                gender_col = col
            elif 'age' in col_lower or 'ዕድሜ' in str(col):
                age_col = col
            elif 'education' in col_lower or 'ትምህርት' in str(col) or 'grade' in col_lower:
                education_col = col
            elif 'business' in col_lower or 'ድርጅት' in str(col) or 'organization' in col_lower:
                business_col = col
        
        # If not found by name, use position-based (common structure)
        if not name_col and len(df.columns) > 1:
            name_col = df.columns[1]  # Usually column 1 is name
        if not phone_col and len(df.columns) > 5:
            phone_col = df.columns[5]  # Usually column 5 is phone
        if not gender_col and len(df.columns) > 2:
            gender_col = df.columns[2]  # Usually column 2 is gender
        if not age_col and len(df.columns) > 3:
            age_col = df.columns[3]  # Usually column 3 is age
        if not education_col and len(df.columns) > 4:
            education_col = df.columns[4]  # Usually column 4 is education
        if not business_col and len(df.columns) > 10:
            business_col = df.columns[10]  # Usually column 10 is business
        
        try:
            print(f"Using columns - Name: {name_col}, Phone: {phone_col}, Gender: {gender_col}, Age: {age_col}")
        except:
            print(f"Using columns - Name: {str(name_col)}, Phone: {str(phone_col)}")
        
        # Process each row
        for idx, row in df.iterrows():
            line_num = idx + 2  # Excel row numbers start from 1, plus header
            
            # Extract data
            full_name = str(row[name_col]).strip() if name_col and pd.notna(row.get(name_col)) else ""
            phone = str(row[phone_col]).strip() if phone_col and pd.notna(row.get(phone_col)) else ""
            gender = str(row[gender_col]).strip() if gender_col and pd.notna(row.get(gender_col)) else ""
            age = str(row[age_col]).strip() if age_col and pd.notna(row.get(age_col)) else ""
            education = str(row[education_col]).strip() if education_col and pd.notna(row.get(education_col)) else ""
            business_name = str(row[business_col]).strip() if business_col and pd.notna(row.get(business_col)) else ""
            
            # Skip if essential data is missing
            if not full_name or full_name == 'nan' or not phone or phone == 'nan':
                continue
            
            # Parse name
            first_name, middle_name, last_name = parse_name(full_name)
            
            # Clean phone number
            phone_number = clean_phone_number(phone)
            if not phone_number:
                continue
            
            # Generate email
            email = generate_email(phone_number, first_name, last_name)
            
            # Calculate date of birth
            date_of_birth = calculate_date_of_birth(age) if age and age != 'nan' else date(1999, 1, 1)
            
            # Create provider data
            provider_data = {
                "first_name": first_name,
                "middle_name": middle_name,
                "last_name": last_name,
                "email": email,
                "phone_number": phone_number,
                "address": DEFAULT_ADDRESS,
                "latitude": DEFAULT_LATITUDE,
                "longitude": DEFAULT_LONGITUDE,
                "nearby_condominum": DEFAULT_NEARBY_CONDOMINUM,
                "washing_machine": True,
                "has_dryer": False,
                "has_iron": True,
                "service_radius": DEFAULT_SERVICE_RADIUS,
                "business_name": business_name if business_name and business_name != 'nan' else None,
                "description": f"Imported from training program. Gender: {gender}, Education: {education}",
                "date_of_birth": date_of_birth.isoformat()
            }
            
            providers.append({
                "line_num": line_num,
                "data": provider_data,
                "original_name": full_name
            })
    
    except Exception as e:
        print(f"Error reading Excel file: {str(e)}")
        import traceback
        traceback.print_exc()
    
    return providers

def post_service_provider(provider_data: Dict, auth_token: Optional[str] = None) -> tuple[bool, str, Optional[Dict]]:
    """POST a service provider to the API endpoint.
    
    Returns: (success, message, response_data)
    """
    try:
        headers = {}
        if auth_token:
            headers["Authorization"] = f"Bearer {auth_token}"
        
        # Convert data to form data format
        form_data = {}
        for key, value in provider_data.items():
            if value is None:
                continue
            if isinstance(value, bool):
                form_data[key] = str(value).lower()
            elif isinstance(value, (int, float)):
                form_data[key] = str(value)
            else:
                form_data[key] = str(value)
        
        response = requests.post(
            PROVIDERS_ENDPOINT,
            data=form_data,
            headers=headers,
            timeout=30
        )
        
        if response.status_code == 201 or response.status_code == 200:
            try:
                response_data = response.json()
                return True, f"Success", response_data
            except:
                return True, f"Success (status {response.status_code})", None
        else:
            error_msg = response.text[:200]  # Limit error message length
            return False, f"Error {response.status_code}: {error_msg}", None
    
    except requests.exceptions.RequestException as e:
        return False, f"Request error: {str(e)}", None
    except Exception as e:
        return False, f"Unexpected error: {str(e)}", None

def get_admin_token(email: str, password: str) -> Optional[str]:
    """Get admin token by logging in."""
    try:
        login_url = f"{BASE_URL}{API_V1_STR}/auth/admin/login"
        response = requests.post(
            login_url,
            json={"email": email, "password": password},
            timeout=60
        )
        
        if response.status_code == 200:
            # Token might be in cookie or response
            # Check for cookie first
            token = response.cookies.get("access_token")
            if not token:
                # Check response body
                data = response.json()
                if "token" in data:
                    token = data["token"]
            return token
        else:
            print(f"Login failed: {response.status_code} - {response.text}")
            return None
    except Exception as e:
        print(f"Error getting admin token: {str(e)}")
        return None

def main():
    """Main function to import service providers."""
    # Parse command line arguments
    parser = argparse.ArgumentParser(description='Import service providers from service_provider_list.xlsx')
    parser.add_argument('--email', help='Admin email for authentication')
    parser.add_argument('--password', help='Admin password for authentication')
    parser.add_argument('--token', help='Admin authentication token')
    parser.add_argument('--skip-auth', action='store_true', help='Skip authentication (will likely fail)')
    args = parser.parse_args()
    
    # Get the script directory and construct file path
    script_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(script_dir, "service_provider_list.xlsx")
    
    if not os.path.exists(file_path):
        print(f"Error: File not found: {file_path}")
        return
    
    print(f"Reading data from {file_path}...")
    providers = parse_excel_file(file_path)
    
    print(f"Found {len(providers)} service providers to import")
    
    if len(providers) == 0:
        print("Warning: No providers found. Check the file format.")
        return
    
    # Handle authentication
    auth_token = None
    
    if args.token:
        auth_token = args.token
        print("Using provided token for authentication")
    elif args.email and args.password:
        print("Logging in with provided credentials...")
        auth_token = get_admin_token(args.email, args.password)
        if not auth_token:
            print("Failed to get admin token. Aborting.")
            return
        print("[OK] Successfully logged in")
    elif args.skip_auth:
        print("Warning: Skipping authentication. Requests may fail with 401 Unauthorized.")
    else:
        # Interactive mode (if stdin is available)
        try:
            print("\nNote: This endpoint requires admin authentication.")
            print("Options:")
            print("1. Enter admin email and password to login")
            print("2. Enter existing admin token")
            print("3. Skip authentication (will likely fail)")
            
            choice = input("\nEnter choice (1/2/3): ").strip()
            
            if choice == "1":
                email = input("Admin email: ").strip()
                password = input("Admin password: ").strip()
                print("Logging in...")
                auth_token = get_admin_token(email, password)
                if not auth_token:
                    print("Failed to get admin token. Aborting.")
                    return
                print("[OK] Successfully logged in")
            elif choice == "2":
                auth_token = input("Enter admin token: ").strip()
                if not auth_token:
                    print("No token provided. Aborting.")
                    return
            else:
                print("Warning: No authentication provided. Requests may fail with 401 Unauthorized.")
        except EOFError:
            print("\nError: Cannot read input. Use command-line arguments:")
            print("  --email EMAIL --password PASSWORD")
            print("  --token TOKEN")
            print("  --skip-auth")
            return
    
    # Import providers
    success_count = 0
    error_count = 0
    duplicate_count = 0
    errors = []
    successful_imports = []
    
    for i, provider_info in enumerate(providers, 1):
        provider_data = provider_info["data"]
        original_name = provider_info["original_name"]
        line_num = provider_info["line_num"]
        
        print(f"\n[{i}/{len(providers)}] Processing: {original_name} (Line {line_num})")
        print(f"  Phone: {provider_data['phone_number']}, Email: {provider_data['email']}")
        
        success, message, response_data = post_service_provider(provider_data, auth_token if auth_token else None)
        
        if success:
            success_count += 1
            successful_imports.append({
                "line_num": line_num,
                "name": original_name,
                "phone": provider_data['phone_number'],
                "email": provider_data['email'],
                "response": response_data
            })
            print(f"  [OK] {message}")
        else:
            # Check if it's a duplicate error
            if "already registered" in message.lower() or "duplicate" in message.lower() or "400" in message:
                duplicate_count += 1
                print(f"  [SKIP] Duplicate (phone/email already exists)")
            else:
                error_count += 1
                error_msg = f"Line {line_num} ({original_name}): {message}"
                errors.append(error_msg)
                print(f"  [ERROR] {message[:200]}")
    
    # Summary
    print("\n" + "="*60)
    print("IMPORT SUMMARY")
    print("="*60)
    print(f"Total processed: {len(providers)}")
    print(f"Successful: {success_count}")
    print(f"Duplicates (skipped): {duplicate_count}")
    print(f"Errors: {error_count}")
    
    # Save successful imports to JSON file
    if successful_imports:
        import json
        report_file = os.path.join(script_dir, "import_report.json")
        with open(report_file, 'w', encoding='utf-8') as f:
            json.dump({
                "summary": {
                    "total": len(providers),
                    "successful": success_count,
                    "duplicates": duplicate_count,
                    "errors": error_count
                },
                "successful_imports": successful_imports,
                "errors": errors
            }, f, indent=2, ensure_ascii=False)
        print(f"\nImport report saved to: {report_file}")
    
    if errors:
        print("\nErrors:")
        for error in errors[:10]:  # Show first 10 errors
            print(f"  - {error}")
        if len(errors) > 10:
            print(f"  ... and {len(errors) - 10} more errors")

if __name__ == "__main__":
    main()

