"""Assemble the offline reading copy using locally verified data and actual run screenshots."""
from pathlib import Path
import re, base64, json, hashlib, zipfile
from build_probe import project,here as build_dir,hashof
here=project/'checks'
lab=here/'对照试验'
def read(p):
    return json.loads(p.read_text(encoding='utf8'))
base=read(here/'体积核验.json')
s=read(lab/'体积核验.json')['sample']
zipfile_path=project/'dist'/s['name']
demo=read(lab/'游玩核验-phone-30.json')
p=demo['runs']['phone']
d=read(lab/'游玩核验-desktop-2.json')
bound=read(lab/'运行边界.json')
assert all(x['sha']==s['sha'] for x in (demo,d,bound))
assert s['sha']==hashof(zipfile_path.read_bytes())
assert len(base['games'])==4  # Historical measurements, other game files are optional.
assert p['passAll'] and p['photos']==6 and p['stages']==120 and p['served']==94 and sorted(p['guests'])==p['reviewed']==list(range(30))
assert d['runs']['desktop']['passAll'] and p['externals']==p['errors']==[]
assert all(x['ready'] for x in bound['cases'].values())
assert bound['cases']['ordinary']['requestedImages']==5 and bound['cases']['ordinary']['webaudio']['peak']>0
assert read(here/'运行边界.json')['cases']['ordinary']['requestedImages']==92
assert bound['recording']['game_sha256']==base['games'][0]['sha']
title=['毛球澡堂','掌心拼豆·惊喜工坊','你防詹姆斯','咖啡拉花 V3.3']
action=['先试这款。洗前洗后的变化看得懂，音效由程序合成，收集 30 只给了玩家继续玩的理由。保存好背景与动物素材的来源记录。',
'小红书第二款候选。保留铺豆、熨烫、揭纸和成品展示。先选自有或明确获准的图纸，复核配乐。B 站还要确认自由画板等用户创作权限。',
'代码体积有优势。场上是机甲，标题和文字使用了真人名字。建议跨发改用《最后一防》等中性标题，并检查封面、文案和字体许可。',
'当前离线版含多款现有角色，公开使用范围尚未核清。上次公开范围受限的原因也没有在本轮核实。先用原创动物或植物图案做小图集，再测试逐笔拉花。']
mib=lambda b:f'{b/(1024**2):.2f}'
rows=''
for n,i in enumerate([0,2,1,3]):
    g=base['games'][i]
    size=mib(s['zipBytes'])+' 实测' if i==0 else '约 '+mib(g['roughDeflatedBytes'])
    rows+=f'<tr><td>{title[i]}</td><td data-k="原版">{mib(g["bytes"])}</td><td data-k="拆包">{size}</td><td>{action[i]}</td></tr>'
def img(file):
    b=(here/'shots'/file).read_bytes()
    return 'data:image/png;base64,'+base64.b64encode(b).decode()
html=(project/'tools'/'guide.html').read_text(encoding='utf-8')
for k,v in dict(ZIP=mib(s['zipBytes']),HTML=f"{s['indexBytes']:,}",UNZIP=mib(s['extractedBytes']),ZBYTES=f"{s['zipBytes']:,}",SHA=s['sha'],CHROME=demo['chrome'].split('.')[0],TABLE=rows,BEFORE=img('01-entry.png'),AFTER=img('10-done-01.png')).items():
    assert '@@'+k+'@@' in html
    html=html.replace('@@'+k+'@@',v)
assert '@@' not in html
html=html.replace('</div></main>\n<nav','</div>\n<nav').replace('</nav>\n<main>','</nav>')
html=html.replace('玩法、绘图、音效和有相应授权的素材可以共用','自有的玩法代码、绘图与音效优先共用，第三方素材按许可范围处理')
html=html.replace('第一条先露泥团，第二条试一下先露半秒吹干后的橘猫，其他内容尽量一致。','先露泥团。如果第二次发内容，试试先露半秒吹干后的橘猫，其他内容尽量一致。')
html=html.replace('nav{justify-content:flex-start','main nav{width:100%;justify-content:flex-start')
html=html.replace('两份 ZIP 都是私有本地文件','两份 ZIP 都只留在本机')
html=html.replace('可直接改用的文案草稿','首发文案草稿').replace('min-width:139px','min-width:160px')
html=html.replace('已做本地网页包实验。没有登录新账号、申请权限、上传或发布。游戏截图来自本次模拟测试。','截图来自本地测试。尚未申请权限、上传或发布。')
html=html.replace('用一条 21 秒的现成实录','用现有的 21 秒实录')
html=re.sub(r'(<a href="https?://[^"]+")>',r'\1 target="_blank" rel="noopener noreferrer">',html)
file=build_dir/'小游戏多平台发布调研-20261227.html'
file.write_bytes(html.replace('\n','\r\n').encode('utf8'))
print(file,file.stat().st_size)
print([(title[i],mib(g['bytes']),mib(g['roughDeflatedBytes'])) for i,g in enumerate(base['games'])])
print('source links',html.count('href="https://'),'main',html.count('<main>'),html.count('</main>'))
