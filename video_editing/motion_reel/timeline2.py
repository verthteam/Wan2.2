import json, re, sys
cfg=json.load(open(sys.argv[1])); W=json.load(open(cfg['words']))
fix={int(k):v for k,v in cfg.get('fixes',{}).items()}; drop=set(cfg.get('drop',[]))
toks=[]
for i,w in enumerate(W):
    t=fix.get(i,w['w'])
    if i in drop or t=='': continue
    if t.startswith('-') and toks: toks[-1]['w']+=t; toks[-1]['e']=w['e']; continue
    toks.append(dict(w=t,s=w['s'],e=w['e'],i=i))
joins=[tuple(j) for j in cfg.get('joins',[])]
out=[];k=0
while k<len(toks):
    hit=None
    for j in joins:
        n=len(j)
        if [re.sub(r'[^\w$%\-]','',x['w']).lower() for x in toks[k:k+n]]==[x.lower() for x in j]: hit=n;break
    if hit:
        g=toks[k:k+hit]; out.append(dict(w=' '.join(x['w'] for x in g),s=g[0]['s'],e=g[-1]['e'])); k+=hit
    else: out.append(toks[k]); k+=1
EM=[e.lower() for e in cfg.get('emph',[])]
for o in out: o['em']=re.sub(r'[.,?!]$','',o['w']).lower() in EM
mw,mc=cfg.get('max_words',3),cfg.get('max_chars',18)
groups=[];cur=[]
for o in out:
    txt=' '.join(x['w'] for x in cur+[o])
    if cur and (len(cur)>=mw or len(txt)>mc or o['s']-cur[-1]['e']>0.45): groups.append(cur);cur=[]
    cur.append(o)
    if re.search(r'[.,?!]$',o['w']): groups.append(cur);cur=[]
if cur: groups.append(cur)
G=[]
for k,g in enumerate(groups):
    end=min(g[-1]['e']+0.35,groups[k+1][0]['s']) if k+1<len(groups) else g[-1]['e']+0.5
    G.append(dict(s=g[0]['s'],e=end,words=[{x:w[x] for x in ('w','s','e','em')} for w in g]))
json.dump(G,open(cfg['out'],'w'),indent=0)
for g in G: print(f"{g['s']:6.2f}-{g['e']:6.2f}",' '.join(('['+w['w']+']') if w['em'] else w['w'] for w in g['words']))
