import fs from 'fs';
import path from 'path';

const tplDir = 'C:\\Users\\aarus\\OneDrive\\Desktop\\CyberBank\\templates';
const outFile = 'views.js';

const files = fs.readdirSync(tplDir).filter(f => f.endsWith('.html'));

let js = `// views.js - Automatically generated from CyberBank templates\n\n`;

for (const file of files) {
    const name = file.replace('.html', '').split('_').map(w => w[0].toUpperCase() + w.slice(1)).join('');
    const content = fs.readFileSync(path.join(tplDir, file), 'utf-8');
    
    let blockMatch = content.match(/{% block content %}([\s\S]*?){% endblock %}/);
    let html = blockMatch ? blockMatch[1].trim() : content;
    
    // Escape backticks and dollars for template literal
    html = html.replace(/`/g, '\\`').replace(/\$/g, '\\$');
    
    js += `export const get${name}Template = () => \`\n${html}\n\`;\n\n`;
}

fs.writeFileSync(outFile, js, 'utf-8');
console.log('Done!');
