"""小島自動檢查：打開網站、走過每個畫面，抓出錯誤、怪文字、被切掉的按鈕。
用法：python3 scripts/check/sitecheck.py   （需要 playwright）
有問題會列出來，結束碼 1；每個畫面的截圖放在 check-out/。"""
import http.server, json, os, re, sys, threading, functools
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'check-out'); os.makedirs(OUT, exist_ok=True)
html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
MARK = 'caps();cloud();'
assert html.count(MARK) == 1, '找不到測試插入點'
test = html.replace(MARK, MARK + 'window.__T=c=>eval(c);', 1)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'

SEED = """(()=>{const inv={};for(const k of ['palm','lamp','bed','bench','fountain','cherry','tent','pond'])inv[k]=2;
localStorage.setItem('vocab-island',JSON.stringify({v:1,upd:Date.now(),coins:%d,bait:3,streak:3,lastOpen:new Date().toISOString().slice(0,10),days:{},newDays:{},goal:10,mute:true,deck:'d1',words:{},tiles:{},inv,custom:[],rq:{},island:'測試島',name:'柚柚',ext:{},motion:true,zoom:1,tour:1,guide:2,a2hs:1,lex:{},home:{lv:2,roof:0,wall:0,door:0}}))})()"""
PREP = """(()=>{E3.lite=1;for(const w of BASE.slice(0,60))S.words[w.id]={b:3,n:2,due:0};S.isl={at:'main',bm:12,seen:12,st:{},b:{}};S.unl={cat:1,frog:1,bear:1,duck:1};
S.tiles={};for(const k of ['palm','cherry','lamp','bed','bench','tent']){const f=freeCells();S.tiles[f[3]]={t:'d',k}}{const f=freeCells();S.tiles[homeFreeTile()||f[0]]={t:'h'}}for(const k of ['cat','frog','bear','duck']){const f=freeCells();S.tiles[f[5]]={t:'r',k}}
S.vh={sum:{lv:1},aut:{lv:1},win:{lv:1}};S.rods=['wood','bronze','silver','gold'];S.rod='gold';S.fbag={sardine:{n:3,v:30},clown:{n:1,v:15}};S.room={items:[{k:'sofa',r:1,c:1,rot:0},{k:'tv',r:0,c:2,rot:0}],inv:{piano:1},wp:0,fl:0,win:0,lt:0,own:{}};save();E3.dirty=true;renderIsland()})()"""
CLEAN = "(()=>{try{closeSheet()}catch(e){}try{if(!$('fx').hidden)closeFishing()}catch(e){}try{if(!$('room').hidden)closeRoom()}catch(e){}try{if(!$('rx').hidden)$('rxX').click()}catch(e){}try{if(placing)endPlace()}catch(e){}try{closeOv()}catch(e){}RVK='main';show('home')})()"
SCREENS = [
 ('首頁', '0'), ('學習', "show('learn')"), ('字典', "show('book')"), ('商店', "S.scat='all';show('shop')"),
 ('商店捲到底', "S.scat='all';show('shop');for(let i=0;i<8;i++)setTimeout(()=>$('shScroll').scrollTop=1e6,i*200)"),
 ('賣東西', "S.scat='sell';show('shop')"), ('小屋家具', "S.scat='rfurn';show('shop')"), ('食材', "S.scat='food';show('shop')"),
 ('背包裝飾', "bagSheet('deco')"), ('背包魚簍', "bagSheet('fish')"), ('背包道具', "bagSheet('tool')"), ('釣竿', "rodSheet()"),
 ('信箱', "mailSheet()"), ('設定', "$('bSet').click()"), ('資料救援', "rescueSheet()"), ('航海地圖', "seaMap()"), ('島民搬家', "resHomes()"),
 ('島民聊天', "resTalk('frog')"), ('裝飾小島', "startPlace()"), ('小屋', "openRoom()"), ('小屋裝潢', "openRoom();setTimeout(()=>decoSheet(),500)"),
 ('廚房', "openRoom();setTimeout(()=>cookSheet('cook'),500)"), ('夏日小屋', "isl().at='sum';openVH('sum')"), ('冬雪小屋', "isl().at='win';openVH('win')"), ('回主島', "isl().at='main';E3.dirty=true;renderIsland()"),
 ('釣魚', "openFishing()"), ('看海', "openRelax()"), ('今日學習', "startSession('daily')"), ('快速複習', "startSession('quick')"), ('拼字', "startSession('spell')"),
 ('拼字忘記了', "startSession('spell');$('fgt').click()"), ('配對選單', "startMatch()"), ('配對闖關', "startMatch('stage')"), ('配對衝刺', "startMatch('rush')"),
 ('柚子幣剛好 0', "S.coins=0;save();applyMerged(mergeStates(S,Object.assign(clone(S),{ecoT:9e15,coins:0}),true),'測試');renderTop();openFishing()"), ('健檢', "docSheet()"),
]
SIZES = [('手機', 390, 844), ('小手機', 360, 640), ('平板橫', 1180, 820), ('平板直', 820, 1180)]
bad = []
with sync_playwright() as p:
    exe = os.environ.get('CHROME')
    br = p.chromium.launch(executable_path=exe or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for label, w, h in SIZES:
        pg = br.new_page(viewport={'width': w, 'height': h}, service_workers='block'); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/index.html', lambda r: r.fulfill(body=test, content_type='text/html; charset=utf-8'))
        pg.route(re.compile(r'^https?://(?!127\.0\.0\.1)'), lambda r: r.abort())
        pg.goto(URL + 'index.html'); pg.evaluate(SEED % 5000); pg.reload()
        try: pg.wait_for_function("window.bootOk&&!document.getElementById('boot')", timeout=30000)
        except Exception: bad.append(f'{label}：開場畫面沒有消失'); continue
        J = lambda e: pg.evaluate('e=>__T(e)', e)
        pg.add_style_tag(content='#updBar{display:none!important}'); J(PREP); pg.wait_for_timeout(1500)
        for name, js in SCREENS:
            try: J(CLEAN); pg.wait_for_timeout(120); J('(()=>{' + js + '})()')
            except Exception as e: bad.append(f'{label}・{name}：打不開 {str(e)[:140]}'); continue
            pg.wait_for_timeout(2600 if name in ('健檢', '商店捲到底') else 1000)
            for t in J('docText()'): bad.append(f'{label}・{name}：怪文字「{t}」')
            for t in J('docCut()'): bad.append(f'{label}・{name}：{t}')
            pg.screenshot(path=os.path.join(OUT, f'{label}_{name}.png'))
            for e in errs: bad.append(f'{label}・{name}：錯誤 {e}')
            errs.clear()
        dup = J("(()=>{const c={};for(const v of allTiles())if(v&&v.t==='r')c[v.k]=(c[v.k]||0)+1;return Object.entries(c).filter(x=>x[1]>1).map(x=>x[0])})()")
        if dup: bad.append(f'{label}：島民重複 {dup}')
        if J("typeof S.coins") != 'number': bad.append(f'{label}：柚子幣壞掉')
        pg.close(); print(label, '檢查完', len(SCREENS), '個畫面')
    br.close()
bad = list(dict.fromkeys(bad))
print('\n'.join(['有 %d 個問題：' % len(bad)] + bad) if bad else '全部沒問題')
sys.exit(1 if bad else 0)
