import json,base64
r=lambda f:open(f).read()
V=r("VERZIJA").strip()
core=f"const VERZIJA = {V};\n"+r("data.js")+r("logic.js")+r("metal.js")+r("ui.js")
f64=lambda n:base64.b64encode(open("fontovi/"+n,"rb").read()).decode()
# fontovi su u fajlu, da radi i bez interneta
font="".join(f'@font-face{{font-family:{fam};font-weight:{w};src:url(data:font/woff2;base64,{f64(n+s+".woff2")}) format("woff2");unicode-range:{u}}}' for fam,n,w in [("Unbounded","unbounded-","300 600"),("Onest","onest-","400 600")] for s,u in [("latin","U+0-FF,U+2000-2FFF"),("latin-ext","U+100-2FF")])
html=f'''<!doctype html><html lang="sr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover"><style>html,body{{margin:0;height:100%;background:#000;overflow:hidden}}{font}{r("ui.css")}</style></head><body><div id="app" style="height:100%"></div><script>
{core}
const Q=[];let W=null;const send=(m)=>{{const j=JSON.stringify(m);if(W){{const f=W;W=null;f(j)}}else Q.push(j)}};
window.__next=(f)=>{{if(Q.length)f(Q.shift());else W=f}};
window.__app=mount(document.getElementById("app"),__BOOT__,send);
</script></body></html>'''
js=r("native.js").replace("__CORE__",r("data.js")+r("logic.js")).replace("__HTML__",json.dumps(html,ensure_ascii=False))
js=f"// Obroci v{V}\n"+js+"// kraj\n"
open("Obroci.js","w").write(js); open("app.html","w").write(html)
print(len(js))
