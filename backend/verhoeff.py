"""
Verhoeff Checksum Algorithm Implementation
Used by UIDAI for 12-digit Aadhaar card number validation.
"""

# Multiplication table (d)
d_table = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
]

# Permutation table (p)
p_table = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
]

# Inverse table (inv)
inv_table = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9]

def validate_verhoeff(number_str: str) -> bool:
    """
    Validates a number string using the Verhoeff algorithm.
    Returns True if valid, False otherwise.
    """
    digits = [int(c) for c in str(number_str) if c.isdigit()]
    if not digits:
        return False
    
    checksum = 0
    for i, digit in enumerate(reversed(digits)):
        checksum = d_table[checksum][p_table[i % 8][digit]]
        
    return checksum == 0

def generate_verhoeff(number_str: str) -> str:
    """
    Generates the Verhoeff checksum digit for a given number string.
    """
    digits = [int(c) for c in str(number_str) if c.isdigit()]
    checksum = 0
    for i, digit in enumerate(reversed(digits)):
        checksum = d_table[checksum][p_table[(i + 1) % 8][digit]]
    return str(inv_table[checksum])

def validate_aadhaar_checksum(aadhaar_number: str) -> dict:
    """
    Validates a 12-digit Aadhaar number string.
    """
    clean_id = ''.join(c for c in aadhaar_number if c.isdigit())
    if len(clean_id) != 12:
        return {
            "is_valid": False,
            "algorithm": "Verhoeff Checksum",
            "reason": f"Invalid length ({len(clean_id)} digits, expected 12)",
            "clean_number": clean_id
        }
    
    is_valid = validate_verhoeff(clean_id)
    return {
        "is_valid": is_valid,
        "algorithm": "Verhoeff Checksum (UIDAI Standard)",
        "reason": "Checksum calculation matched UIDAI specification" if is_valid else "Verhoeff checksum verification failed - number is mathematically invalid",
        "clean_number": f"{clean_id[:4]} {clean_id[4:8]} {clean_id[8:]}"
    }

def validate_pan_checksum(pan_number: str) -> dict:
    """
    Validates a 10-character PAN number structure.
    Format: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F).
    """
    clean_pan = pan_number.strip().upper()
    import re
    is_valid = bool(re.match(r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$', clean_pan))
    return {
        "is_valid": is_valid,
        "algorithm": "Income Tax Department PAN Structure Regex",
        "reason": "Valid 10-character PAN structure" if is_valid else "Invalid PAN structure format",
        "clean_number": clean_pan
    }

def validate_passport_checksum(passport_number: str) -> dict:
    """
    Validates Indian Passport number structure.
    Format: 1 letter followed by 7 digits.
    """
    clean_pass = passport_number.strip().upper()
    import re
    is_valid = bool(re.match(r'^[A-Z]{1}[0-9]{7}$', clean_pass))
    return {
        "is_valid": is_valid,
        "algorithm": "ICAO Doc 9303 Passport Structure",
        "reason": "Valid Passport structure" if is_valid else "Invalid Passport format",
        "clean_number": clean_pass
    }
