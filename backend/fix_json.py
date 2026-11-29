"""
Fix the incomplete serviceprovider.json file
"""
import json

# Read the incomplete JSON file
with open('serviceprovider.json', 'r', encoding='utf-8') as f:
    content = f.read()

# Remove trailing commas and incomplete entries
content = content.rstrip()
if content.endswith(','):
    content = content[:-1]

# Add proper closing
if not content.endswith(']}'):
    # Find last complete entry and close properly
    last_bracket = content.rfind(']')
    if last_bracket > 0:
        # Check if we're inside an inner array
        content = content[:last_bracket + 1]
        
        # Now we need to close the outer structure
        # Count opening and closing brackets to determine what we need
        opening_square = content.count('[')
        closing_square = content.count(']')
        opening_curly = content.count('{')
        closing_curly = content.count('}')
        
        # Add missing closing brackets
        if closing_square < opening_square:
            content += '\n' + ('    ]' * (opening_square - closing_square))
        
        # Close the main object
        if closing_curly < opening_curly:
            content += '\n}'

# Try to parse and re-save
try:
    data = json.loads(content)
    # Save the fixed version
    with open('serviceprovider_fixed.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=4)
    print("✓ JSON file fixed and saved as serviceprovider_fixed.json")
    
    # Show summary
    if isinstance(data, dict) and "ወጣቶች" in data:
        print(f"  Total entries: {len(data['ወጣቶች'])}")
except json.JSONDecodeError as e:
    print(f"❌ Still has JSON errors: {e}")
    print("Trying alternative fix...")
    
    # Alternative: manually reconstruct
    lines = content.split('\n')
    # Find the last complete array entry
    reconstructed = []
    brace_count = 0
    in_array = False
    
    for line in lines:
        reconstructed.append(line)
        brace_count += line.count('[') - line.count(']')
        if '{' in line and brace_count == 1:
            in_array = True
    
    # Close arrays properly
    while brace_count > 0:
        if brace_count > 1:
            reconstructed.append('        ]')
        else:
            reconstructed.append('    ]')
        brace_count -= 1
    
    reconstructed.append('}')
    
    content_fixed = '\n'.join(reconstructed)
    
    try:
        data = json.loads(content_fixed)
        with open('serviceprovider_fixed.json', 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=4)
        print("✓ JSON file fixed using alternative method")
        if isinstance(data, dict) and "ወጣቶች" in data:
            print(f"  Total entries: {len(data['ወጣቶች'])}")
    except Exception as e2:
        print(f"❌ Alternative fix failed: {e2}")
