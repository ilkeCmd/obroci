import json
r=lambda f:open(f).read()
V=r("VERZIJA").strip()
core=f"const VERZIJA = {V};\n"+r("data.js")+r("logic.js")+r("ui.js")
html=f'''<!doctype html><html lang="sr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><style>html,body{{margin:0;height:100%;background:#000;overflow:hidden}}{r("ui.css")}</style></head><body><div id="app" style="height:100%"></div><script>
{core}
const Q=[];let W=null;const send=(m)=>{{const j=JSON.stringify(m);if(W){{const f=W;W=null;f(j)}}else Q.push(j)}};
window.__next=(f)=>{{if(Q.length)f(Q.shift());else W=f}};
window.__app=mount(document.getElementById("app"),__BOOT__,send);
</script></body></html>'''
js=r("native.js").replace("__CORE__",r("data.js")+r("logic.js")).replace("__HTML__",json.dumps(html,ensure_ascii=False))
js=f"// Obroci v{V}\n"+js+"// kraj\n"
open("Obroci.js","w").write(js); open("app.html","w").write(html)
print(len(js))
