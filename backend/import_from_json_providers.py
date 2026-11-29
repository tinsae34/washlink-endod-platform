"""
Script to import service providers from serviceprovider.json
and POST them to the API endpoint.
"""
import json
import os
import requests
import re
import argparse
from datetime import datetime, date
from typing import Dict, List, Optional
import sys

# API Configuration
BASE_URL = "http://localhost:8000"
API_V1_STR = "/api/v1"
PROVIDERS_ENDPOINT = f"{BASE_URL}{API_V1_STR}/providers"

# Default values for missing required fields
DEFAULT_LATITUDE = 9.0320  # Addis Ababa City Hall
DEFAULT_LONGITUDE = 38.7467
DEFAULT_ADDRESS = "Addis Ababa, Ethiopia"
DEFAULT_NEARBY_CONDOMINUM = "Central Area"
DEFAULT_SERVICE_RADIUS = 10.0

def parse_name(full_name: str) -> tuple[str, str, str]:
    """Parse full name into first, middle, and last name."""
    if not full_name or full_name.strip() == "" or full_name == "null":
        return ("Unknown", "", "")
    
    # Remove extra whitespace
    full_name = " ".join(str(full_name).split())
    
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
    if not phone or phone.strip() == "" or phone == "null":
        return None
    
    # Remove all non-digit characters
    cleaned = re.sub(r'\D', '', str(phone).strip())
    
    # Handle Ethiopian phone numbers (remove leading 0 if present)
    if cleaned.startswith('0'):
        cleaned = cleaned[1:]
    
    # Ensure it's a valid number (at least 9 digits)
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
    
    return f"{first_clean}.{last_clean}{phone_number}@washlink.com"

def calculate_date_of_birth(age: str) -> date:
    """Calculate date of birth from age."""
    try:
        age_str = str(age).strip()
        age_int = int(age_str)
        # Assume current year is 2025, calculate birth year
        birth_year = 2025 - age_int
        # Use January 1st as default
        return date(birth_year, 1, 1)
    except (ValueError, TypeError):
        # Default to 25 years old if age is invalid
        return date(2000, 1, 1)

def parse_json_file(file_path: str) -> List[Dict]:
    """Parse the JSON file and extract service provider data."""
    providers = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        # The JSON structure has a key "ወጣቶች" which contains an array of arrays
        youth_data = data.get("ወጣቶች", [])
        
        if not youth_data:
            print("Warning: No youth data found in JSON")
            return providers
        
        print(f"Total rows in JSON: {len(youth_data)}")
        
        # Skip header rows (first few rows are headers)
        # Looking at the structure, data starts after the header rows
        # Let's find where actual data starts (rows with numeric index in first column)
        data_start_index = 0
        for i, row in enumerate(youth_data):
            if row and len(row) > 0:
                first_cell = str(row[0]).strip()
                # Check if first cell is a number (data rows start with index numbers)
                if first_cell.isdigit():
                    data_start_index = i
                    break
        
        print(f"Data starts at row index: {data_start_index}")
        
        # Process data rows
        for idx in range(data_start_index, len(youth_data)):
            row = youth_data[idx]
            
            if not row or len(row) < 6:
                continue
            
            # Based on the JSON structure:
            # [0] = Index number
            # [1] = Full Name (ስም ከነአያት)
            # [2] = Gender (ፆታ)
            # [3] = Age (ዕድሜ)
            # [4] = Education Level (የትም/ደረጃ)
            # [5] = Phone Number (የተለማማጁ ስልክ ቁጥር)
            # [10] = Business/Organization Name (የተለማመዱበት ድርጅት ስም)
            
            try:
                full_name = str(row[1]).strip() if len(row) > 1 and row[1] else ""
                gender = str(row[2]).strip() if len(row) > 2 and row[2] else ""
                age = str(row[3]).strip() if len(row) > 3 and row[3] else ""
                education = str(row[4]).strip() if len(row) > 4 and row[4] else ""
                phone = str(row[5]).strip() if len(row) > 5 and row[5] else ""
                business_name = str(row[10]).strip() if len(row) > 10 and row[10] else ""
                
                # Skip if essential data is missing or is null
                if not full_name or full_name in ['null', 'None', '']:
                    continue
                if not phone or phone in ['null', 'None', '']:
                    continue
                
                # Parse name
                first_name, middle_name, last_name = parse_name(full_name)
                
                # Clean phone number
                phone_number = clean_phone_number(phone)
                if not phone_number:
                    print(f"  Skipping {full_name}: Invalid phone number {phone}")
                    continue
                
                # Generate email
                email = generate_email(phone_number, first_name, last_name)
                
                # Calculate date of birth
                date_of_birth = calculate_date_of_birth(age) if age and age not in ['null', 'None', ''] else date(2000, 1, 1)
                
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
                    "business_name": business_name if business_name and business_name not in ['null', 'None', ''] else None,
                    "description": f"Imported from youth employment program. Gender: {gender}, Education: {education}",
                    "date_of_birth": date_of_birth.isoformat()
                }
                
                providers.append({
                    "line_num": idx + 1,
                    "data": provider_data,
                    "original_name": full_name
                })
            except Exception as e:
                print(f"  Error processing row {idx}: {str(e)}")
                continue
    
    except Exception as e:
        print(f"Error reading JSON file: {str(e)}")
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
            token = response.cookies.get("access_token")
            if not token:
                # Check response body
                data = response.json()
                if "access_token" in data:
                    token = data["access_token"]
                elif "token" in data:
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
    parser = argparse.ArgumentParser(description='Import service providers from serviceprovider.json')
    parser.add_argument('--email', help='Admin email for authentication')
    parser.add_argument('--password', help='Admin password for authentication')
    parser.add_argument('--token', help='Admin authentication token')
    parser.add_argument('--skip-auth', action='store_true', help='Skip authentication (will likely fail)')
    parser.add_argument('--limit', type=int, help='Limit number of providers to import (for testing)')
    args = parser.parse_args()
    
    # Get the script directory and construct file path
    script_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(script_dir, "serviceprovider_fixed.json")
    
    if not os.path.exists(file_path):
        print(f"Error: File not found: {file_path}")
        return
    
    print(f"Reading data from {file_path}...")
    providers = parse_json_file(file_path)
    
    print(f"Found {len(providers)} service providers to import")
    
    if len(providers) == 0:
        print("Warning: No providers found. Check the file format.")
        return
    
    # Apply limit if specified
    if args.limit and args.limit > 0:
        providers = providers[:args.limit]
        print(f"Limiting to first {args.limit} providers for testing")
    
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
        # Interactive mode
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
    if successful_imports or errors:
        report_file = os.path.join(script_dir, "import_report_json.json")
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
