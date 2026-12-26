import json,sys
src=open('/home/claude/cb/tools/play_kit/climb.py').read();exec(src[src.index("m={"):src.index("def run(L)")])
print(json.dumps({k:a(v) for k,v in json.loads(sys.argv[1]).items()},ensure_ascii=False))
