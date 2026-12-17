import subprocess, os
T=open('tpl.html').read()
C={'r1':dict(k='HIRING A SALES TEAM?',h='Stop paying<br>sales teams to<br><b>show up</b>',c='<span>$5M</span> closed in 2 years on commission'),
   'r2':dict(k='THE HIDDEN COST',h='The cost that’s<br>not in your<br><b>accounts</b>',c='Slow replies · Silent clients · Unpaid invoices'),
   'r3':dict(k='BUFFETT WAS RIGHT',h='Reputation is<br>lost <b>after</b><br>the sale',c='<span>&lt;2%</span> refunds · <span>80%+</span> retention · 1,000+ clients')}
for r,d in C.items():
    open(f'{r}.html','w').write(T.replace('{{IMG}}',f'{r}_face.png').replace('{{K}}',d['k']).replace('{{H}}',d['h']).replace('{{C}}',d['c']))
    subprocess.run(['node','shot.js',os.path.abspath(f'{r}.html'),os.path.abspath(f'Verth_{r}_cover.png')],check=True)
