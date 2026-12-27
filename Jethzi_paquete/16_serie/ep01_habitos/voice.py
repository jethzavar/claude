import json,subprocess,wave,numpy as np
S=json.load(open('segs_src.json'));V='../tts/es_MX-claude-high.onnx'
SR=22050;GAP=0.45;parts=[];tim=[];t=0
for i,s in enumerate(S):
    if not s['tts']:
        d=s.get('fix',3.2);a=np.zeros(int(d*SR),np.int16)
    else:
        subprocess.run(['python3','-m','piper','-m',V,'--length-scale','1.08','--sentence-silence','0.35','-f',f'v{i}.wav'],input=s['tts'].encode(),check=True,capture_output=True)
        w=wave.open(f'v{i}.wav');SR=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16)
        a=np.concatenate([a,np.zeros(int(GAP*SR),np.int16)])
    parts.append(a);tim.append(dict(s=round(t,3),e=round(t+len(a)/SR,3)));t+=len(a)/SR
full=np.concatenate(parts+[np.zeros(int(1.5*SR),np.int16)]);tim[-1]['e']=round(t+1.5,3)
w=wave.open('voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(full.tobytes());w.close()
json.dump(tim,open('timing.json','w'))
# mouth per 1/12 s
f=full.astype(float)/32768;n=int(len(f)/SR*12)+1;hop=SR/12
rms=np.array([np.sqrt(np.mean(f[int(k*hop):int((k+1)*hop)]**2)) if int(k*hop)<len(f) else 0 for k in range(n)])
thr=max(0.02,np.percentile(rms[rms>0.005],35)) if (rms>0.005).any() else 0.02
m=[bool(r>thr) for r in rms]
# avoid long open: alternate when sustained
for k in range(2,len(m)):
    if m[k] and m[k-1] and m[k-2]: m[k]=False
json.dump(m,open('mouth.json','w'))
print('dur',round(len(full)/SR,1),'thr',round(thr,3))
