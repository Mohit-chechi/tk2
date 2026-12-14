import urllib.request
import re

url = "https://github.com/Mohit-chechi?tab=repositories"
req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
try:
    with urllib.request.urlopen(req) as resp:
        html = resp.read().decode("utf-8")
        matches = re.findall(r'/Mohit-chechi/([^"/]+)', html)
        seen = set()
        clean = []
        for m in matches:
            if m not in seen and m not in ['followers', 'following']:
                seen.add(m)
                clean.append(m)
        print("Repositories on profile:", clean)
except Exception as e:
    print("Error:", e)
