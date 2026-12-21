import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
sr = 32000
beat=0.64
total=round(beat*6*16*sr)
bus=np.zeros((total,2))
rng=np.random.default_rng(374)
pi=np.pi
def put(b,x,v,pan=0):
    i=int(sr*beat*b)%total
    blk=np.stack([np.sqrt(.5-pan/2)*x,np.sqrt(.5+pan/2)*x],axis=1)*v
    first=min(total-i,len(x))
    bus[i:i+first]+=blk[:first];bus[:len(x)-first]+=blk[first:]
def hz(n): return 293.665*2**(n/12)
def time(d):return np.arange(round(sr*d))/sr
def pluck(b,key,v,pan=0,dec=1.6,harps=False):
    f=hz(key);t=time(dec*3)
    x=np.zeros_like(t)
    for k,a in enumerate([1,.55,.45,.34,.12,.19,.11,.07,.09,.08,.04,.07,.05,.04,.03] if not harps else [1,.38,.30,.11,.07,.07,.045,.02],1):
        h=(f*k*(1+.000048*k*k))
        x+=a*np.sin(2*pi*h*(t+.00035*(1-np.exp(-32*t)))+rng.uniform(-.7,.7))*np.exp(-t*(1+.53*k)/dec)*(0.74+.26*np.cos(2*pi*t*(.45+.22*k)))
    x*=np.minimum(1,t/.006)*np.minimum(1,(t[-1]-t)/.06)
    put(b,x,v,pan)
def chime(b,k,v):
    t=time(5)
    z=sum(np.sin(2*pi*hz(k)*n*t)*np.exp(-t*d)*a for n,a,d in [(1,1,1.5),(1.005,.75,1.75),(2.02,.56,2.5),(2.69,.23,2.7),(3.95,.18,4),(5.21,.1,4)])
    put(b,z*np.minimum(1,t/.005),v,-.3)
def flute(b,key,L,fromkey=None,v=1):
    length=L*beat+.08;t=time(length);s=t/length
    bend=0 if fromkey is None else (fromkey-key)*np.exp(-(t/.07)**2)
    pitch=key+bend-.075*np.exp(-t*21)+.066*np.sin(2*pi*t*5.15+.4*np.sin(12*t))*np.minimum(1,s*4)+.018*np.sin(25*t)-.1*s**9
    ph=(2*pi/sr)*np.cumsum(hz(pitch))
    breath=sosfilt(butter(2,[450,3100],fs=sr,btype='bandpass',output='sos'),rng.standard_normal(len(t)))
    env=(1-np.exp(-t/.035))*np.minimum(1,np.maximum((length-t)/min(.2,length*.31),0))**1.2*(1-.19*s+.028*np.sin(30*t))
    snd=np.sin(ph)+(.27-.1*s)*np.sin(2*ph+.8)+.115*np.sin(3*ph+.3)+.036*np.sin(4*ph)+.02*np.sin(5*ph)+(.065+.034*np.exp(-t*20))*breath
    put(b,snd*env,.22*v*(1.0-key*.013),.08)
def tabla(b,low,v):
    t=time(.65); f=91 if low else hz(0)
    p=2*pi*f*(t+(.008 if low else .0016)*(1-np.exp(-64*t))+(.008 if low else 0)*(1-np.cos(t*12)))
    snd=sum(a*np.sin(p*n)*np.exp(-t*n*7) for n,a in [(1,1),(2.001,.42),(3.02,.23),(4.22,.18),(5.36,.13)])
    snd+=.16*np.exp(-t*87)*rng.standard_normal(len(t))
    put(b,snd*np.minimum(1,t/.002),v,.25 if low else -.25)
for m in range(16):
    b=m*6
    for off,n,vl in [(0,-17,.078),(.88,-12,.073),(1.8,-12,.055),(3.14,-24,.135),(4.8,-12,.05)]:pluck(b+off,n,vl,-.4,3.35)
    root=[0,9,4,2,0,7,9,2,9,7,4,2,0,4,2,0][m]
    for off,n,vl in [(0,root,.092),(.55,12,.043),(2,7,.065),(3,4 if m%2==0 else 2,.084),(4.5,9,.055),(5,7,.057)]:
        pluck(b+off,n,vl,.47,2.3,True)
    if 2<=m<15:
        for off,l,v in [(0,1,.13),(.03,0,.055),(1,0,.05),(2,0,.049),(3,1,.08),(4,0,.059),(5,1,.052),(5.5,0,.032)]:tabla(b+off,l,v)
for start,notes in [
(0.12,[(12,.85),(16,.85),(19,1),(24,1.2)]),(23.48,[(14,.68),(16,.62),(19,.65)]),(48.1,[(19,.65),(24,.5),(28,.6)]),(83,[(16,.58),(19,.7),(21,.6)])]:
    for i,(k,v) in enumerate(notes):chime(start+i*.28,k,.057*v)
phrases=[
(3,[(0,1.45,-3),(2,.5,0),(4,2,2),(7,1.5,4),(4,1,7),(2,.5,4),(0,1.7,2)]),
(13,[(2,1,0),(4,.5,2),(7,1.5,4),(9,2,7),(7,.5,9),(4,1.5,7),(2,2,4)]),
(24.5,[(7,.5,4),(9,1,7),(12,2,9),(9,1,12),(7,1.5,9),(4,.5,7),(2,1,4),(4,2.5,2)]),
(36,[(2,1,0),(4,1,2),(2,1,4),(0,1.5,2),(-3,.5,0),(-5,2,-3),(0,2.8,-5)]),
(49,[(4,1,0),(7,1,4),(9,.5,7),(12,2,9),(14,1,12),(12,2,14),(9,.5,12),(7,1.7,9)]),
(60,[(9,1.5,7),(7,.5,9),(4,2,7),(7,1,4),(4,.5,7),(2,1.5,4),(0,3,2)]),
(73,[(0,1,-3),(2,.5,0),(4,2,2),(7,1.5,4),(4,1,7),(2,.5,4),(0,1,2),(2,1.7,0)]),
(84,[(7,1,4),(4,1,7),(2,1,4),(-3,1,0),(0,3.5,-3)])]
for b,notes in phrases:
    for k,l,k0 in notes:
        flute(b,k,l,k0,rng.uniform(.9,1.04));b+=l
t=time(3.5)
for c in [0,1]:
    ir=rng.normal(0,1,len(t))*np.exp(-2.2*t)*np.minimum(1,t/.08);ir[:800]=0
    ir=sosfilt(butter(2,6900,fs=sr,output='sos'),ir);ir/=np.linalg.norm(ir)
    dry=bus[:,c].copy(); echo=fftconvolve(dry,ir)
    echo[:len(echo)-total]+=echo[total:]
    bus[:,c]+=echo[:total]*.34+np.roll(dry,round((beat*.74+c*.02)*sr))*.145
    bus[:,c]=sosfilt(butter(2,62,btype='highpass',fs=sr,output='sos'),bus[:,c])
bus=np.tanh(bus*1.13);bus*=.82/np.max(abs(bus))
wavfile.write('petals.wav',sr,(bus*32767).astype('int16'))
