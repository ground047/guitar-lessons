import re,os,base64
d=os.path.dirname(os.path.abspath(__file__))
r=lambda f:open(os.path.join(d,f)).read()
ICON='data:image/png;base64,'+base64.b64encode(open(os.path.join(d,'icon.png'),'rb').read()).decode()
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rootlight</title>
<link rel="icon" type="image/png" href="{ICON}">
<meta name="claude:search" content="Rootlight is a guitar practice app with an interactive fretboard you can tap to hear notes and chords. It has a 24-step lesson plan with progress for two players, chord finder, every-note map, chord chart, triad shapes, pentatonic boxes and a CAGED map. Dark stage-lights look with an orange root, blue 3rd and white 5th.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;700&family=Unbounded:wght@500;700;800;900&display=swap" rel="stylesheet">
<style>
{r("app.css")}
</style></head><body>
<div class="wrap" id="app"><p style="font-family:system-ui;color:#CFC9EA">Loading Rootlight…</p></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script>
const ICON="{ICON}";
{r("data.js")}
{r("music.js")}
{r("app.js")}
</script></body></html>
'''
open(os.path.join(d,'index.html'),'w').write(html); print(len(html))
