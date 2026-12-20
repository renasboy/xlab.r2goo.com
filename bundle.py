from pathlib import Path
from base64 import b64encode
import re
dist=Path('dist')
def uri(f,t):
    return 'data:'+t+';base64,'+b64encode((dist/f).read_bytes()).decode()
html=(dist/'index.html').read_text()
css=(dist/'style.css').read_text()
for f,t in [('LilitaOne.ttf','font/ttf'),('mouse.webp','image/webp'),('lab.webp','image/webp'),('worlds.webp','image/webp'),('pip.webp','image/webp'),('crew.webp','image/webp'),('valley.webp','image/webp'),('works.webp','image/webp'),('pals.webp','image/webp'),('bench.webp','image/webp')]:
    css=css.replace('url('+f+')','url("'+uri(f,t)+'")')
assert all(ref.strip('"').startswith('data:') for ref in re.findall(r'url\(([^)]+)\)',css))
html=html.replace('href="icon.png"','href="'+uri('icon.png','image/png')+'"')
html=html.replace('src="logo.webp"','src="'+uri('logo.webp','image/webp')+'"')
html=re.sub(r'<link rel="preload"[^>]+>','',html)
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html=html.replace('</head>','<!--\n'+(dist/'OFL.txt').read_text()+'\n-->\n</head>')
for script in ('engine.js','tycoon.js','rail.js','main.js'):
    html=html.replace('<script src="'+script+'"></script>','<script>\n'+(dist/script).read_text()+'\n</script>')
assert all(x.startswith('data:') for x in re.findall(r'(?:href|src)="(.*?)"',html))
assert html.count('<script>')==html.count('</script>')==4
Path('XLab-Steam-Express-2.6.html').write_text(html)
