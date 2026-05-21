import fs from 'fs';

let content = fs.readFileSync('views_final.js', 'utf-8');

// 1. Convert simple inline ifs: {{ 'something' if cond }} or {{ 'A' if cond else 'B' }}
content = content.replace(/\{\{\s*'([^']+)'\s+if\s+([^}]+?)\s*\}\}/g, (match, text, cond) => {
    // If there's an 'else' inside cond
    if (cond.includes('else')) {
        let parts = cond.split('else');
        let c = parts[0].trim();
        let el = parts[1].trim().replace(/'/g, ''); // assume simple string
        return `\$\{${c} ? '${text}' : '${el}'\}`;
    }
    return `\$\{${cond} ? '${text}' : ''\}`;
});

// 2. Convert standard if blocks
content = content.replace(/\{%\s*if\s+(.*?)\s*%\}/g, (match, cond) => {
    // Fix Python session.get('user_id')
    cond = cond.replace(/session\.get\('user_id'\)/g, "session.id");
    return `\$\{(${cond}) ? \``;
});
content = content.replace(/\{%\s*elif\s+(.*?)\s*%\}/g, (match, cond) => {
    return `\` : (${cond}) ? \``;
});
content = content.replace(/\{%\s*else\s*%\}/g, `\` : \``);
content = content.replace(/\{%\s*endif\s*%\}/g, `\` : ''\}`);

// 3. Convert for blocks
content = content.replace(/\{%\s*for\s+(\w+)\s+in\s+([^%]+?)\s*%\}/g, (match, item, list) => {
    list = list.trim();
    // Convert Python array slicing like `customers[:10]` to JS `.slice(0, 10)`
    list = list.replace(/\[:(\d+)\]/, '.slice(0, $1)');
    return `\$\{${list}.map(${item} => \``;
});
content = content.replace(/\{%\s*endfor\s*%\}/g, `\`).join('')\}`);

// 4. Manual fixes for known pythonisms
content = content.replace(/target_user\.is_active/g, 'target_user.is_active');
content = content.replace(/not target_user\.is_active/g, '!target_user.is_active');
content = content.replace(/not c\.is_active/g, '!c.is_active');
content = content.replace(/not u\.is_active/g, '!u.is_active');
content = content.replace(/u\.id != session\.id/g, 'u.id !== session.id');
content = content.replace(/txn\.from_user_id == user\.id/g, 'txn.from_user_id === user.id');
content = content.replace(/target_user\.role == '(\w+)'/g, "target_user.role === '$1'");

// We don't need getBaseTemplate
content = content.replace(/export const getBaseTemplate[\s\S]*?`;/, '');

fs.writeFileSync('views_compiled.js', content);
console.log("Compilation complete!");
