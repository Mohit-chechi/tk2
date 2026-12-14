import pypdf

files = [
    r"C:\Users\chech\OneDrive\Desktop\Mohit-resume\FAANGPath_Mohit.pdf",
    r"C:\Users\chech\OneDrive\Desktop\Mohit-resume\main_juspay_sde.pdf",
    r"C:\Users\chech\OneDrive\Desktop\Mohit-resume\mohit-final-mangoai.pdf",
    r"C:\Users\chech\OneDrive\Desktop\Mohit-resume\Mohit_Chaudhary_Resume.pdf",
]

for f in files:
    print("=" * 60)
    print("FILE:", f)
    reader = pypdf.PdfReader(f)
    for i, page in enumerate(reader.pages):
        print(f"--- Page {i+1} ---")
        print(page.extract_text())
