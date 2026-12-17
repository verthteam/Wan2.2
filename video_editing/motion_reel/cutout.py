import sys
from rembg import remove, new_session
from PIL import Image
s=new_session(sys.argv[1])
for p in sys.argv[2:]:
    im=Image.open(p).convert('RGB'); out=remove(im,session=s,post_process_mask=True); out.save(p.replace('c_','cut_'))
