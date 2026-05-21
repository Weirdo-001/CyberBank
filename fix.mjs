import fs from 'fs';

let content = fs.readFileSync('views.js', 'utf-8');

// Replace standard Jinja vars
content = content.replace(/\{\{\s*([a-zA-Z0-9_.\(\)\['\]]+)(\|length)?\s*\}\}/g, (match, p1, p2) => {
    let jsExpr = p1;
    
    // Convert common Jinja filters/functions
    if (jsExpr === "csrf_token()") return '""';
    if (jsExpr.startsWith('url_for')) return "'#'"; 
    
    if (p2 === '|length') {
        jsExpr += '.length';
    }
    
    // Replace array slices like logs[:10] or user.created_at[:19]
    jsExpr = jsExpr.replace(/\[:(\d+)\]/g, '.slice(0, $1)');
    
    // Format balance
    if (jsExpr.includes('"{:,.2f}".format')) {
        let varMatch = jsExpr.match(/\((.*?)\)/);
        if (varMatch) jsExpr = `parseFloat(${varMatch[1]}).toFixed(2)`;
    }
    
    return `\$\{${jsExpr}\}`;
});

// Fix logic loops and conditions manually because regex is hard.
// Actually, I'll write the JS view functions manually into `views_final.js` to ensure they are perfect.

fs.writeFileSync('views_final.js', content);
