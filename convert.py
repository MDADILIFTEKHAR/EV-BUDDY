import re

with open('d:\\ev all in one\\ev_smart_buddy (1).html', 'r', encoding='utf-8') as f:
    html = f.read()

css_match = re.search(r'<style>(.*?)</style>', html, re.DOTALL)
css = css_match.group(1) if css_match else ''

body_match = re.search(r'<body>(.*?)</body>', html, re.DOTALL)
body = body_match.group(1) if body_match else ''

# Remove script
body = re.sub(r'<script>.*?</script>', '', body, flags=re.DOTALL)

# Convert class to className
body = body.replace('class="', 'className="')

# Convert inline styles
def style_replacer(match):
    styles = [s.strip() for s in match.group(1).split(';') if s.strip()]
    obj_styles = []
    for s in styles:
        if ':' in s:
            k, v = s.split(':', 1)
            k = k.strip()
            v = v.strip()
            # camelCase
            k = re.sub(r'-([a-z])', lambda m: m.group(1).upper(), k)
            obj_styles.append(f"{k}: '{v}'")
    return "style={{" + ", ".join(obj_styles) + "}}"

body = re.sub(r'style="(.*?)"', style_replacer, body)

# Convert onclick
body = re.sub(r'onclick="(.*?)"', lambda m: f"onClick={{() => {{ {m.group(1).replace('go(', 'setActiveTab(')} }} }}", body)

# SVG fixes
body = body.replace('stroke-width', 'strokeWidth')
body = body.replace('stop-color', 'stopColor')
body = body.replace('xmlns="http://www.w3.org/2000/svg"', '')

out = f"""
export const RawCSS = `{css}`;
export const RawJSX = () => (
    <>
        {body}
    </>
);
"""

with open('d:\\ev all in one\\frontend\\src\\app\\converted.tsx', 'w', encoding='utf-8') as f:
    f.write(out)
