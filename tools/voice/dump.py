# 묶음 NN 지후의 지금 글을 사람이 읽는 모양으로 (python tools/voice/dump.py 01)
import os, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from voice_lib import extract, load, plain
n = sys.argv[1]
ids = [l.split()[1] for l in open(os.path.join(D, 'batches', 'ORDER.txt'), encoding='utf-8') if l.startswith(n + ' ')]
E = extract(load())
for i in ids:
    print('##', i)
    for k, f in E[i].items():
        if k == 'info':
            for a, b in f['v']: print('  I', a, '|', plain(b).replace('\n', ' / '))
        else: print(' ', k, '|', f['v'])
