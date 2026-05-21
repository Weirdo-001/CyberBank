import os
import glob
import re

template_dir = r"C:\Users\aarus\OneDrive\Desktop\CyberBank\templates"
out_file = r"C:\Users\aarus\OneDrive\Desktop\cyberbank-deploy\views.js"

html_files = glob.glob(os.path.join(template_dir, "*.html"))
js_content = "import { getSession, getTxns, getUsers, getLogs, getPending, getOTP } from './store.js';\n\n"

for fpath in html_files:
    fname = os.path.basename(fpath)
    func_name = "render" + "".join([p.capitalize() for p in fname.replace(".html", "").split("_")])
    
    with open(fpath, "r", encoding="utf-8") as f:
        content = f.read()
    

    match = re.search(r"{%\s*block content\s*%}(.*?){%\s*endblock\s*%}", content, re.DOTALL)
    if match:
        html = match.group(1).strip()
    else:
        html = content
        
  
    html = html.replace('', '\\')
    
   
    js_content += f"export function {func_name}(data) {{\n    return \\n{html}\\n;\n}}\n\n"

with open(out_file, "w", encoding="utf-8") as f:
    f.write(js_content)
