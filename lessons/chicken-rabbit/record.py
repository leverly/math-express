import json,asyncio,edge_tts,pathlib
jobs=json.loads(pathlib.Path('voice.json').read_text())
lim=asyncio.Semaphore(2)
async def read(k,v):
 p=pathlib.Path('voice',k+'.mp3')
 if p.exists() and p.stat().st_size>4000:return
 async with lim:
  try:
   await edge_tts.Communicate(v,'zh-CN-XiaoxiaoNeural',rate='-4%').save(str(p))
   print(k,p.stat().st_size,flush=True)
  except Exception as e: print(k,type(e).__name__,flush=True)
async def main():
 await asyncio.gather(*(read(k,v) for k,v in jobs.items()))
asyncio.run(main())
