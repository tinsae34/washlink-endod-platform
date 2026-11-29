
import json
import os

def check_file(filename, output_name):
    print(f"\n--- Checking {output_name} ({filename}) ---")
    if not os.path.exists(filename):
        print(f"File {filename} not found.")
        return

    try:
        with open(filename, 'r', encoding='utf-8') as f:
            content = f.read()
            # Handle potential BOM or weird encoding from PowerShell
            if content.startswith('\ufeff'):
                content = content[1:]
            
            # PowerShell might output detailed object info if not piped correctly, but `curl > file` usually works.
            # If it's the raw content object from Invoke-WebRequest, it might be messy.
            # But we used `curl -s ... > file`.  Let's hope it's clean JSON.
            # If not, we might need to look for `[` and `]`.
            start = content.find('[')
            end = content.rfind(']')
            if start != -1 and end != -1:
                content = content[start:end+1]
            
            data = json.loads(content)
            
        print(f"Found {len(data)} providers.")
        
        found_ids = 0
        total_services = 0
        categories = set()
        
        for p in data:
            print(f"Provider: {p.get('company_name')}")
            services = p.get('services', [])
            if not services:
                print("  [WARN] No services found.")
            
            for s in services:
                total_services += 1
                sub_id = s.get('subcategory_id')
                if sub_id:
                    found_ids += 1
                    categories.add(sub_id)
                else:
                    print(f"   [FAIL] Service '{s.get('name')}' MISSING subcategory_id")
        
        print(f"Summary: {found_ids}/{total_services} services have subcategory_id.")
        print(f"Unique categories found: {len(categories)}")
        if categories:
            print(f"Sample categories: {list(categories)[:5]}")
            
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON: {e}")
        print(f"File content preview: {content[:100]}...")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_file("local_providers.json", "LOCAL (Port 8000)")
    check_file("prod_providers.json", "PRODUCTION")
