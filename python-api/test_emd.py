import sys
try:
    import EMD
    print("EMD package imported successfully")
    print("Available classes:", [x for x in dir(EMD) if not x.startswith('_')])
    
    if hasattr(EMD, 'EEMD'):
        print("EEMD class found in EMD package")
    else:
        print("EEMD class NOT found in EMD package")
        print("Available classes:", [x for x in dir(EMD) if x[0].isupper()])
        
except ImportError as e:
    print(f"Failed to import EMD: {e}")
    print("\nTrying alternative imports...")
    
    try:
        import PyEMD
        print("PyEMD package imported successfully")
        print("Available classes:", [x for x in dir(PyEMD) if not x.startswith('_')])
    except ImportError as e2:
        print(f"Failed to import PyEMD: {e2}")
