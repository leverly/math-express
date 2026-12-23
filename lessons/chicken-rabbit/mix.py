# The chapters follow the on-screen lesson. Leave a breath before each change.
import pathlib, subprocess
start=[0,8,15,22.5,30.5,38,47.5,53,62]
cmd=['ffmpeg','-loglevel','error','-nostdin','-y','-i','checks/raw.mp4','-stream_loop','-1','-i','theme.mp3']
mix=['[1:a]atrim=0:62,volume=0.16,afade=t=out:st=60:d=2[bg]']
for i,t in enumerate(start[:-1]):
    mp='voice/film%d.mp3'%(i+1)
    length=float(subprocess.check_output(['ffprobe','-v','error','-of','csv=p=0','-show_entries','format=duration',mp]))
    speed=max(1,length/(start[i+1]-t-.34))
    cmd+=['-i',mp]
    mix.append(f'[{i+2}:a]atempo={speed},adelay={int(t*1000+115)}:all=1[v{i}]')
mix.append('[bg]'+''.join(f'[v{i}]' for i in range(8))+'amix=inputs=9:duration=first:normalize=0,alimiter=limit=0.96[mix]')
subprocess.run(cmd+['-filter_complex',';'.join(mix),'-map','0:v','-map','[mix]','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','recap.mp4'],check=True)
