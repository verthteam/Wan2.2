import json, re, sys
W = json.load(open(sys.argv[1]))
# merge tokens
toks=[]
for w in W:
    t=w['w']
    if t.startswith('-') and toks:
        toks[-1]['w']+=t; toks[-1]['e']=w['e']; continue
    toks.append(dict(w=t,s=w['s'],e=w['e']))
# join multiword units
def join(a,b): return dict(w=a['w']+' '+b['w'], s=a['s'], e=b['e'])
out=[]; i=0
while i<len(toks):
    a=toks[i]; b=toks[i+1] if i+1<len(toks) else None
    if b and (re.match(r'^\$\d',a['w']) and b['w'].startswith('million') or a['w'].lower()=='day' and re.match(r'^\d',b['w']) or a['w']=='30' and b['w'].startswith('days')):
        a=join(a,b); i+=1
    if a['w']=='First' and i+2<len(toks) and toks[i+1]['w']=='Class':
        a=join(join(a,toks[i+1]),toks[i+2]); i+=2
    out.append(a); i+=1
for o in out:
    o['w']=o['w'].replace('day ','Day ')
    if o['w'].lower().startswith('follow-up') and o['s']>46: o['w']='“FOLLOW-UP”'
EMPH={'million','CRM','follow-ups','$5 million','$3 million','existing','clients','trust','Day 7','Day 30','offer','consistency','“FOLLOW-UP”','timeline','30 days'}
for o in out:
    core=re.sub(r'[.,]$','',o['w'])
    o['em']= core in EMPH
# groups
groups=[]; cur=[]
def flush():
    global cur
    if cur: groups.append(cur); cur=[]
for o in out:
    txt=' '.join(x['w'] for x in cur+[o])
    if cur and (len(cur)>=3 or len(txt)>18 or o['s']-cur[-1]['e']>0.45): flush()
    cur.append(o)
    if re.search(r'[.,?!]$',o['w']): flush()
flush()
G=[]
for k,g in enumerate(groups):
    end = min(g[-1]['e']+0.35, groups[k+1][0]['s']) if k+1<len(groups) else g[-1]['e']+0.5
    G.append(dict(s=g[0]['s'], e=end, words=g))
json.dump(G, open(sys.argv[2],'w'), indent=1)
for g in G: print(f"{g['s']:6.2f}-{g['e']:6.2f}", ' '.join(('['+w['w']+']') if w['em'] else w['w'] for w in g['words']))
