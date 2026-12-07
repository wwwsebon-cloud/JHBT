# 지후 설명글 도구 시험 (python3 -m unittest tools/voice/test_voice.py -v)
import os, sys, unittest
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
FX = os.path.join(D, 'fixture.html')
from voice_lib import extract, plain, nums

def fx():
    return open(FX, encoding='utf-8', newline='').read()

class TestExtract(unittest.TestCase):
    def test_extract_spans(self):
        s = fx(); E = extract(s)
        p = E['a1']['passive']
        self.assertEqual(s[p['a']:p['b']], p['v'])
        self.assertNotEqual(E['a1']['passive']['a'], E['a2']['passive']['a'])  # 같은 문구 · 다른 위치
        self.assertEqual(E['a1']['desc']['v'], '<b>SP 5</b> · 대상에게 피해를 줍니다.')  # 주석 속 desc 는 무시
        self.assertEqual(plain(E['a3']['passive']['v']), "지후's 따옴표 3초")
        self.assertEqual(plain(E['a3']['info']['v'][1][1]).count('\n'), 2)  # 목록 줄
        self.assertNotIn('출격제한', [k for k, _ in E['a1']['info']['v']])  # unshift 줄은 안 뽑음
        self.assertNotIn('coin', E)  # getter 줄은 안 뽑음
        self.assertEqual(E['a2']['r6']['v'], '받는 피해가 7% 감소합니다.')  # 한 줄에 여러 지후
        self.assertIn('ult', E['a2']); self.assertNotIn('ult', E['a1'])
        self.assertEqual(sorted(E), ['a1', 'a2', 'a3'])  # ULT 의 같은 모양 줄을 지후로 착각하지 않음
        i = E['a1']['info']; self.assertTrue(s[i['a']:i['b']].startswith('[[') and s[i['a']:i['b']].endswith(']]'))

    def test_nums(self):
        self.assertEqual(nums('반경 <b>1.2칸</b> · <b>SP 5</b>'), ['1.2', '5'])
        self.assertEqual(nums('색 <b style="x:1">2</b>'), ['2'])  # 태그 속 숫자는 안 셈

if __name__ == '__main__':
    unittest.main()
