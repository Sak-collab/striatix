import subprocess, sys
S=sys.argv[1]; F=sys.argv[2] if len(sys.argv)>2 else 'design/film/Outfit.ttf'
W,H=4096,1024
G='0x1F5D45'; INK='0x14201A'
f=[]
def t(txt,x,y,size,color=G,wght=None,anchor='c'):
    txt=txt.replace("'", "’").replace(':','\\:').replace(',','\\,')
    xe = f'{x}-text_w/2' if anchor=='c' else (f'{x}' if anchor=='l' else f'{x}-text_w')
    f.append(f"drawtext=fontfile={F}:text='{txt}':fontsize={size}:fontcolor={color}:x={xe}:y={y}")
def tracked(txt,cx,y,size,track):
    # rough per-letter layout for wide tracking
    adv=size*0.62+track
    x0=cx-adv*(len(txt)-1)/2
    for i,ch in enumerate(txt): t(ch,int(x0+i*adv),y,size)
# front panel centred at u=0.5
cx=2048
tracked('STRIATIX',cx,330,190,70)
f.append(f"drawbox=x={cx-60}:y=575:w=120:h=4:color={G}:t=fill")
tracked('DAILY FOCUS POWDER',cx,625,44,18)
t('7-IN-1 COGNITIVE DRINK POWDER',cx,800,38,INK)
t('30 SERVINGS',cx,860,38,INK)
# dose panel centred at u=0.18
dx=740
t('EVERY DOSE, ON THE LABEL',dx,170,46,G)
f.append(f"drawbox=x={dx-330}:y=240:w=660:h=3:color={G}:t=fill")
rows=[("Caffeine Anhydrous","150 mg"),("L-Theanine","200 mg"),("L-Tyrosine","750 mg"),("Lion's Mane Extract 4:1","750 mg"),("HydroCurc","250 mg"),("Magnesium Malate","150 mg"),("Vitamin B-Complex","15 mg")]
for i,(n,d) in enumerate(rows):
    y=275+i*84
    t(n,dx-330,y,40,INK,anchor='l'); t(d,dx+330,y,40,G,anchor='r')
    f.append(f"drawbox=x={dx-330}:y={y+66}:w=660:h=1:color=0x14201A@0.2:t=fill")
# side panel u=0.82
t('MIX. SIP. THINK.',3360,420,64,G)
t('One scoop in 12 oz of water.',3360,530,38,INK)
t('STRIATIX SUPPLEMENTS',3360,860,30,G)
vf=','.join(f)
subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f'color=c=0xF1ECE1:s={W}x{H}','-frames:v','1','-vf',vf,S+'/label.png'],check=True)
print('ok')
