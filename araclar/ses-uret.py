# Sesli anlatım dosyalarını üretir (Microsoft Edge sinir ağı sesleri, edge-tts ile).
# Kullanım:  node araclar/metinler.mjs > metinler.json
#            python araclar/ses-uret.py metinler.json            (yalnızca eksik/değişen dosyaları üretir)
# Çıktı:     assets/ses/<sahne>/<id>.tr.mp3 ve <id>.en.mp3
# Gerekenler: pip install edge-tts
import asyncio, hashlib, json, os, re, sys
import edge_tts

SESLER = {'tr': ('tr-TR-EmelNeural', '+4%'), 'en': ('en-US-AvaNeural', '+0%')}
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def okunur(metin, dil):
    m = re.sub(r'\((DOĞRULANACAK|TO BE VERIFIED)\)', '', metin)
    birim = {'tr': ('metre', 'kilometre', 'derece', 'çarpı', 'bölü', 'karekök ', 'yaklaşık ', 'Hicrî', 'Milâdî'),
             'en': ('metres', 'kilometres', 'degrees', 'times', 'divided by', 'the square root of ', 'about ', 'AH', 'CE')}[dil]
    m = re.sub(r'(\d)\s?km\b', r'\1 ' + birim[1], m)
    m = re.sub(r'(\d)\s?m\b', r'\1 ' + birim[0], m)
    m = m.replace('°', ' ' + birim[2]).replace('×', ' ' + birim[3] + ' ').replace('÷', ' ' + birim[4] + ' ')
    m = m.replace('√', birim[5]).replace('~', birim[6]).replace('–', ' ile ' if dil == 'tr' else ' to ')
    if dil == 'tr':
        m = m.replace('(ör.', '(örneğin').replace('ör. ', 'örneğin ')
    return re.sub(r'\s+', ' ', m).strip()

async def uret(kayit, dil, sem):
    yol = os.path.join(KOK, 'assets', 'ses', kayit['sahne'], f"{kayit['id']}.{dil}.mp3")
    metin = okunur(kayit[dil], dil)
    imza = hashlib.sha1((SESLER[dil][0] + SESLER[dil][1] + metin).encode()).hexdigest()[:12]
    imzaYolu = yol + '.imza'
    if os.path.exists(yol) and os.path.exists(imzaYolu) and open(imzaYolu).read() == imza:
        return False
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    async with sem:
        for deneme in range(4):
            try:
                await edge_tts.Communicate(metin, SESLER[dil][0], rate=SESLER[dil][1]).save(yol)
                break
            except Exception as e:  # ağ hatası: tekrar dene
                if deneme == 3: raise
                await asyncio.sleep(2)
    open(imzaYolu, 'w').write(imza)
    return True

async def ana(dosya):
    kayitlar = json.load(open(dosya, encoding='utf-8'))
    sem = asyncio.Semaphore(4)
    sonuc = await asyncio.gather(*[uret(k, d, sem) for k in kayitlar for d in ('tr', 'en')])
    print(f'{sum(sonuc)} dosya üretildi, {len(sonuc) - sum(sonuc)} dosya zaten güncel.')

asyncio.run(ana(sys.argv[1]))
