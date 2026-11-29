"""
Script to import service providers from serviceprovider.json file
and POST them to the API endpoint.
"""
import json
import os
import requests
import re
from datetime import datetime, date
from typing import Dict, List, Optional
import sys

# API Configuration
BASE_URL = "http://localhost:8000"
API_V1_STR = "/api/v1"
PROVIDERS_ENDPOINT = f"{BASE_URL}{API_V1_STR}/providers"

# Default values for missing required fields
DEFAULT_LATITUDE = 9.1450  # Addis Ababa approximate
DEFAULT_LONGITUDE = 38.7617
DEFAULT_ADDRESS = "Addis Ababa, Ethiopia"
DEFAULT_NEARBY_CONDOMINUM = "Belemikura Sub-city"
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
    if not phone or str(phone).strip() == "" or str(phone).lower() == 'null':
        return None
    
    # Remove all non-digit characters
    cleaned = re.sub(r'\D', '', str(phone).strip())
    
    # Handle Ethiopian phone numbers (remove leading 0 if present)
    if cleaned.startswith('0'):
        cleaned = cleaned[1:]
    
    # Ensure it's a valid number (Ethiopian mobile numbers are 9 digits without country code)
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
    
    return f"{first_clean}.{last_clean}.{phone_number}@washlink.test"


def calculate_date_of_birth(age: str) -> date:
    """Calculate date of birth from age."""
    try:
        age_int = int(str(age).strip())
        # Assume current year is 2025 (based on user's date), calculate birth year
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
        
        # The data structure has a key "ወጣቶች" (youth) containing array of arrays
        youth_data = data.get("ወጣቶች", [])
        
        if not youth_data:
            print("No youth data found in JSON file")
            return providers
        
        print(f"Found {len(youth_data)} rows in JSON file")
        
        # Skip the first few rows which are headers
        # Based on the file structure, actual data starts around row 5 (index 4)
        data_rows = youth_data[4:]  # Skip header rows
        
        for idx, row in enumerate(data_rows, 1):
            # Check if row has enough columns and is not empty
            if not row or len(row) < 6:
                continue
            
            # Extract data from array indices
            # Index 0: Serial number
            # Index 1: Full name
            # Index 2: Gender
            # Index 3: Age
            # Index 4: Education level
            # Index 5: Phone number
            # Index 10: Training organization
            # Index 13: Employment organization
            # Index 14: Employment sector
            
            serial_no = row[0] if len(row) > 0 else None
            full_name = row[1] if len(row) > 1 else None
            gender = row[2] if len(row) > 2 else None
            age = row[3] if len(row) > 3 else None
            education = row[4] if len(row) > 4 else None
            phone = row[5] if len(row) > 5 else None
            training_org = row[10] if len(row) > 10 else None
            employment_org = row[13] if len(row) > 13 else None
            employment_sector = row[14] if len(row) > 14 else None
            
            # Skip if essential data is missing
            if not full_name or not phone:
                continue
            
            # Skip if values are 'null' string or None
            if str(full_name).lower() == 'null' or str(phone).lower() == 'null':
                continue
            
            # Parse name
            first_name, middle_name, last_name = parse_name(str(full_name))
            
            # Clean phone number
            phone_number = clean_phone_number(phone)
            if not phone_number:
                print(f"  [SKIP] Row {idx}: Invalid phone number: {phone}")
                continue
            
            # Generate email
            email = generate_email(phone_number, first_name, last_name)
            
            # Calculate date of birth
            date_of_birth = calculate_date_of_birth(age) if age else date(2000, 1, 1)
            
            # Determine business name (prefer employment org, fallback to training org)
            business_name = None
            if employment_org and str(employment_org).lower() != 'null':
                business_name = str(employment_org).strip()
            elif training_org and str(training_org).lower() != 'null':
                business_name = str(training_org).strip()
            
            # Create description
            description_parts = []
            if gender:
                description_parts.append(f"Gender: {gender}")
            if education:
                description_parts.append(f"Education: {education}")
            if employment_sector:
                description_parts.append(f"Sector: {employment_sector}")
            
            description = "Youth training program participant. " + ", ".join(description_parts) if description_parts else None
            
            # Create provider data
            provider_data = {
                "first_name": first_name,
                "middle_name": middle_name if middle_name else "",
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
                "business_name": business_name,
                "description": description,
                "date_of_birth": date_of_birth.isoformat()
            }
            
            providers.append({
                "row_num": idx,
                "data": provider_data,
                "original_name": full_name,
                "serial_no": serial_no
            })
    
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
            if value is None or value == "":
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
                if "token" in data:
                    token = data["token"]
                elif "access_token" in data:
                    token = data["access_token"]
            return token
        else:
            print(f"Login failed: {response.status_code} - {response.text}")
            return None
    except Exception as e:
        print(f"Error getting admin token: {str(e)}")
        return None


def main():
    """Main function to import service providers from JSON."""
    import argparse
    
    # Parse command line arguments
    parser = argparse.ArgumentParser(description='Import service providers from serviceprovider.json')
    parser.add_argument('--email', help='Admin email for authentication')
    parser.add_argument('--password', help='Admin password for authentication')
    parser.add_argument('--token', help='Admin authentication token')
    parser.add_argument('--file', default='serviceprovider.json', help='Path to JSON file (default: serviceprovider.json)')
    parser.add_argument('--skip-auth', action='store_true', help='Skip authentication')
    parser.add_argument('--limit', type=int, help='Limit number of records to import (for testing)')
    args = parser.parse_args()
    
    # Get file path
    script_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(script_dir, args.file) if not os.path.isabs(args.file) else args.file
    
    if not os.path.exists(file_path):
        print(f"Error: File not found: {file_path}")
        return
    
    print(f"Reading data from {file_path}...")
    providers = parse_json_file(file_path)
    
    print(f"\nFound {len(providers)} service providers to import")
    
    if len(providers) == 0:
        print("Warning: No providers found. Check the file format.")
        return
    
    # Apply limit if specified
    if args.limit and args.limit > 0:
        providers = providers[:args.limit]
        print(f"Limited to first {args.limit} records for testing")
    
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
    elif not args.skip_auth:
        print("\n⚠️  No authentication provided!")
        print("The API requires admin authentication. Please provide:")
        print("  --email YOUR_EMAIL --password YOUR_PASSWORD")
        print("  OR --token YOUR_TOKEN")
        print("  OR --skip-auth (will likely fail)")
        return
    
    # Import providers
    success_count = 0
    error_count = 0
    duplicate_count = 0
    errors = []
    successful_imports = []
    
    print("\n" + "="*60)
    print("STARTING IMPORT")
    print("="*60)
    
    for i, provider_info in enumerate(providers, 1):
        provider_data = provider_info["data"]
        original_name = provider_info["original_name"]
        row_num = provider_info["row_num"]
        serial_no = provider_info.get("serial_no", "")
        
        print(f"\n[{i}/{len(providers)}] #{serial_no} - {original_name}")
        print(f"  Phone: {provider_data['phone_number']}")
        
        success, message, response_data = post_service_provider(provider_data, auth_token)
        
        if success:
            success_count += 1
            successful_imports.append({
                "row_num": row_num,
                "serial_no": serial_no,
                "name": original_name,
                "phone": provider_data['phone_number'],
                "email": provider_data['email'],
                "business_name": provider_data.get('business_name'),
                "response": response_data
            })
            print(f"  ✓ [SUCCESS] Created successfully")
        else:
            # Check if it's a duplicate error
            if "already registered" in message.lower() or "duplicate" in message.lower() or "400" in message:
                duplicate_count += 1
                print(f"  ⊘ [DUPLICATE] Already exists")
            else:
                error_count += 1
                error_msg = f"Row {row_num} (#{serial_no} - {original_name}): {message}"
                errors.append(error_msg)
                print(f"  ✗ [ERROR] {message[:150]}")
    
    # Summary
    print("\n" + "="*60)
    print("IMPORT SUMMARY")
    print("="*60)
    print(f"Total processed:       {len(providers)}")
    print(f"✓ Successful:          {success_count}")
    print(f"⊘ Duplicates (skipped): {duplicate_count}")
    print(f"✗ Errors:              {error_count}")
    
    # Save detailed report
    if successful_imports or errors:
        report_file = os.path.join(script_dir, "json_import_report.json")
        with open(report_file, 'w', encoding='utf-8') as f:
            json.dump({
                "summary": {
                    "timestamp": datetime.now().isoformat(),
                    "source_file": args.file,
                    "total": len(providers),
                    "successful": success_count,
                    "duplicates": duplicate_count,
                    "errors": error_count
                },
                "successful_imports": successful_imports,
                "errors": errors
            }, f, indent=2, ensure_ascii=False)
        print(f"\n📄 Import report saved to: {report_file}")
    
    if errors:
        print(f"\n❌ Errors encountered ({len(errors)}):")
        for error in errors[:10]:  # Show first 10 errors
            print(f"  - {error}")
        if len(errors) > 10:
            print(f"  ... and {len(errors) - 10} more errors")
    
    print("\n" + "="*60)


if __name__ == "__main__":
    main()

