import json,subprocess,wave,numpy as np
S=json.load(open('segs.json'));V='../tts/es_MX-claude-high.onnx'
parts=[];tim=[];t=0;SR=22050
for i,s in enumerate(S):
    pre=np.zeros(int(s.get('pre',0.2)*SR),np.int16);post=np.zeros(int(s.get('post',0.45)*SR),np.int16)
    if s['t']:
        subprocess.run(['python3','-m','piper','-m',V,'--length-scale','1.1','--sentence-silence','0.4','-f',f'v{i}.wav'],input=s['t'].encode(),check=True,capture_output=True)
        w=wave.open(f'v{i}.wav');SR=w.getframerate();a=np.frombuffer(w.readframes(w.getnframes()),np.int16)
    else:a=np.zeros(0,np.int16)
    seg=np.concatenate([pre,a,post]);parts.append(seg)
    tim.append(dict(sc=s['sc'],s=t,e=t+len(seg)/SR,vs=t+len(pre)/SR,ve=t+(len(pre)+len(a))/SR,jet=s.get('jet'),x={k:v for k,v in s.items() if k not in ('sc','t','pre','post','jet')}));t+=len(seg)/SR
full=np.concatenate(parts)
w=wave.open('voz.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(full.tobytes());w.close()
f=full.astype(float)/32768;hop=SR/12;n=int(len(f)/hop)+1
rms=np.array([np.sqrt(np.mean(f[int(k*hop):int((k+1)*hop)]**2)) if int(k*hop)<len(f) else 0 for k in range(n)])
thr=max(0.02,np.percentile(rms[rms>0.005],35));m=[bool(r>thr) for r in rms]
for k in range(2,len(m)):
    if m[k] and m[k-1] and m[k-2]: m[k]=False
json.dump(dict(tim=tim,mouth=m),open('timing.json','w'));print(round(len(full)/SR,1))
print([(x['sc'],round(x['s'],1)) for x in tim])
