"""python tools/test_ui5_icons.py — ui5-icons.py 의 표 읽기 시험"""
import importlib.util, os
spec = importlib.util.spec_from_file_location('u5i', os.path.join(os.path.dirname(__file__), 'ui5-icons.py'))
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
SRC = "x\r\nconst U5_ICONS = {\r\n  gem: { use: '재화 막대', size: 64, core: 1, svg: '<svg/>' },\r\n  menu: { use: '메뉴', size: 48, core: 0, pic: 1, svg: '<svg a=\"1\"/>' },\r\n};\r\n"
L = m.parse(SRC)
assert [x['id'] for x in L] == ['gem', 'menu'], L
assert L[0]['core'] == 1 and L[0]['size'] == 64 and L[0]['use'] == '재화 막대' and L[0]['pic'] == 0
assert L[1]['pic'] == 1 and L[1]['svg'] == '<svg a="1"/>'
real = m.parse(open(os.path.join(os.path.dirname(__file__), '..', 'index.html'), encoding='utf-8').read())
assert len(real) >= 10 and all(x['svg'].startswith('<svg') and x['size'] > 0 and x['use'] for x in real), '실제 표 모양'
print('통과', len(real))
