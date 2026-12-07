# 지후 설명글 도구 시험 (python3 -m unittest tools/voice/test_voice.py -v)
import os, sys, unittest
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
FX = os.path.join(D, 'fixture.html')
from voice_lib import extract, plain, nums, numset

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

import importlib.util
def _vc():
    sp = importlib.util.spec_from_file_location('vc', os.path.join(D, 'voice-check.py'))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m

def F(v): return {'v': v, 'a': 0, 'b': 0}

class TestCheck(unittest.TestCase):
    def run1(self, d, base=None, allow=None):
        vc = _vc(); E = {'x': d}
        b = base if base is not None else {'x': numset(d)}
        return vc.check(E, b, allow or {})
    def has(self, lst, word): return any(word in x for x in lst)

    def test_middot_fails(self):
        f, w = self.run1({'passive': F('공격력이 오르고 · 속도가 빨라집니다.')})
        self.assertTrue(self.has(f, 'x passive'))
    def test_fragment_fails_but_sp_clause_ok(self):
        f, _ = self.run1({'desc': F('<b>SP 5</b>. 대상에게 화상을 입히며 화상은 겹쳐 쌓입니다.')})
        self.assertTrue(self.has(f, '조각'))
        f, _ = self.run1({'desc': F('SP 5를 모으면 대상에게 화상을 입히며 화상은 겹쳐 쌓입니다.')})
        self.assertEqual(f, [])
    def test_banned_phrases(self):
        for t in ['그 누구보다 빠르게 달리며 적을 벱니다.', '적을 낚는다고 합니다. 그래서 다들 피하며 도망갑니다.', '그는 언제나 맨 앞에 서서 동료를 지킵니다.', '(패시브) 일반 공격이 주변 적에게 퍼집니다.']:
            f, _ = self.run1({'passive': F(t)}); self.assertTrue(f, t)
    def test_flav_identity_fails(self):
        f, _ = self.run1({'flav': F('반창고를 좋아하는 지후입니다.')}); self.assertTrue(self.has(f, 'x flav'))
    def test_short_sentence_warns_list_line_not(self):
        _, w = self.run1({'passive': F('공격하지 않습니다. 3초마다 카드 두 장을 뽑아 공격하거나 아군을 돕습니다.')})
        self.assertTrue(self.has(w, '짧은'))
        _, w = self.run1({'info': F([['♠ 공격', '둘째 장에 따라 효과가 달라지며 아래처럼 나뉩니다.\\n♠: 150% 피해\\n♣: 120% 피해']])})
        self.assertFalse(self.has(w, '짧은'))
    def test_number_diff(self):
        base = {'x': {'passive': ['2', '1', '1100']}}
        d = {'passive': F('라운드가 시작되고 2초 뒤 순간이동하며 첫 공격은 1초 안에 큰 피해를 줍니다.')}
        f, _ = self.run1(d, base); self.assertTrue(self.has(f, '1100'))
        f, _ = self.run1(d, base, {'x': {'drop': ['1100'], 'add': []}}); self.assertEqual(f, [])
        f, _ = self.run1({'passive': F('라운드가 시작되고 2초 뒤 순간이동하며 1초 동안 숨고 1100% 피해를 7번 줍니다.')}, base)
        self.assertTrue(self.has(f, '7'))
    def test_flav_global(self):
        vc = _vc()
        E = {i: {'flav': F(t)} for i, t in enumerate(['가 지후는 달립니다!', '나 지후는 뜁니다!', '다 지후는 걷습니다.', '라 지후는 달려요.'])}
        _, w = vc.check(E, {i: {} for i in E}, {})
        self.assertTrue(self.has(w, '느낌표')); self.assertTrue(self.has(w, '해요'))
        E = {i: {'flav': F(f'{n} 지후는 언제나 적을 노립니다.')} for i, n in enumerate('가나다')}
        _, w = vc.check(E, {i: {} for i in E}, {}); self.assertTrue(self.has(w, '언제나'))

def _va():
    sp = importlib.util.spec_from_file_location('va', os.path.join(D, 'voice-apply.py'))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m

class TestApply(unittest.TestCase):
    def test_quote_escaped_and_roundtrips(self):
        t = "지후's 새 글은 \\ 하나를 씁니다."
        s2 = _va().apply(fx(), {'ids': {'a3': {'passive': t}}})
        self.assertEqual(plain(extract(s2)['a3']['passive']['v']), t)
    def test_only_that_id_changes(self):
        s2 = _va().apply(fx(), {'ids': {'a1': {'passive': '새 문구'}}})
        E = extract(s2); self.assertEqual(E['a1']['passive']['v'], '새 문구')
        self.assertEqual(E['a2']['passive']['v'], '같은 문구 <b>1.2칸</b>입니다.')
    def test_info_newline_and_flav_insert(self):
        s2 = _va().apply(fx(), {'ids': {'a3': {'info': [['카드', '3초마다 뽑으며\n♠: 1']]}, 'a2': {'flav': '나 지후는 버팁니다.'}}})
        E = extract(s2)
        self.assertEqual(plain(E['a3']['info']['v'][0][1]), '3초마다 뽑으며\n♠: 1')
        self.assertIn("\\n", E['a3']['info']['v'][0][1])
        self.assertEqual(E['a2']['flav']['v'], '나 지후는 버팁니다.')
        self.assertIn("name: '나 지후', flav: '나 지후는 버팁니다.', rarity", s2)
    def test_raw_count_mismatch_raises(self):
        with self.assertRaises(ValueError):
            _va().apply(fx(), {'ids': {'a1': {'passive': '새'}}, 'raw': [['없는 글', '바뀜', 1]]})
