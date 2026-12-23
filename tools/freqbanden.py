# Maakt src/inhoud/h4-freqbanden.js: per woord uit de woordtrainer de frequentieband (1 = 1-1000, 2 = 1001-2000, 3 = 2001-3000).
# Nodig: pip install wordfreq lemminflect, en een lijst met de woorden uit de trainer (JSON) als eerste argument.
# Bron: wordfreq (Robyn Speer, data CC BY-SA 4.0). Woordvormen worden met lemminflect teruggebracht tot hun stam;
# elke nieuwe stam telt als een woordfamilie, in volgorde van gebruik.
import json, re, sys
from wordfreq import top_n_list
from lemminflect import getAllLemmas
# keuring 16: woorden die lemminflect naar een andere stam brengt (wound is hier een wond, shorts een korte broek)
ZELF={'wound','shorts','glasses','pleased','striking','framed','journaling','maths','clothes','trousers','jeans','scissors','news','stairs','left','leaves'}
def stam(w):
    w=w.lower()
    if w in ZELF: return w
    for pos in ('VERB','NOUN','ADJ','ADV'):
        l=getAllLemmas(w,upos=pos)
        if l: return list(l.values())[0][0]
    return w
fam=[]; gezien=set()
for w in top_n_list('en',12000):
    if not re.fullmatch(r"[a-z]+",w): continue
    s=stam(w)
    if s not in gezien: gezien.add(s); fam.append(s)
rang={s:i for i,s in enumerate(fam)}
banden={1:[],2:[],3:[]}
for w in json.load(open(sys.argv[1])):
    if not re.fullmatch(r"[A-Za-z]+",w.strip()): continue
    r=rang.get(stam(w))
    if r is not None and r<3000: banden[r//1000+1].append(w.lower())
kop=open('src/inhoud/h4-freqbanden.js',encoding='utf-8').read().split('const WT_FREQ_BANDEN')[0]
uit=kop+"const WT_FREQ_BANDEN={\n"+",\n".join(f"  {n}:'{' '.join(sorted(set(banden[n])))}'" for n in (1,2,3))+"\n};\n"
open('src/inhoud/h4-freqbanden.js','w',encoding='utf-8').write(uit)
print({n:len(v) for n,v in banden.items()})
