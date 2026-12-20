# src/part1.html + src/part2.js -> index.html (아이폰 홈 화면 앱). 실행: python3 src/build.py
import re,pathlib
R=pathlib.Path(__file__).parent; OUT=R.parent
p1=(R/'part1.html').read_text(encoding='utf8');p2=(R/'part2.js').read_text(encoding='utf8')
head_add='''<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="차곡">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0b1f3a" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b1f3a" media="(prefers-color-scheme: dark)">
<meta name="format-detection" content="telephone=no">
<meta name="robots" content="noindex,nofollow">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" href="icons/icon-192.png">
'''
safe='''<style>
/* 아이폰 노치·홈 바 영역 */
#hdr{padding-top:env(safe-area-inset-top)}
#fab{bottom:calc(24px + env(safe-area-inset-bottom));right:calc(24px + env(safe-area-inset-right))}
#toasts{bottom:calc(24px + env(safe-area-inset-bottom))}
@media(max-width:600px){#toasts{bottom:calc(96px + env(safe-area-inset-bottom))}}
#sheetBody{padding-bottom:calc(24px + env(safe-area-inset-bottom))}
#drawer{padding-top:calc(24px + env(safe-area-inset-top));padding-bottom:calc(24px + env(safe-area-inset-bottom))}
#detail{padding-top:calc(24px + env(safe-area-inset-top));padding-bottom:calc(24px + env(safe-area-inset-bottom))}
.endsp{height:calc(120px + env(safe-area-inset-bottom))}
html{-webkit-tap-highlight-color:transparent}
body{overscroll-behavior-y:none}
</style>
'''
sw='''<script>
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
if('serviceWorker' in navigator){let had=!!navigator.serviceWorker.controller,done=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!done){done=true;location.reload()}had=true})}
</script>
'''
s=p1.replace('<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',1)
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s,count=1)
s=s.replace('<title>','%s<title>'%head_add,1)
s=s.replace('</head>',safe+'</head>',1)
assert 'viewport-fit=cover' in s and 'manifest.webmanifest' in s
out=s+'<script>\n'+p2+'\n</script>\n'+sw+'</body></html>\n'
(OUT/'index.html').write_text(out,encoding='utf8')
print('index.html',len(out))
