// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "gap": "pub struct Editor {\n    /// Tekst je `buf[..start]`, pa `buf[end..]`. Između je rupa.\n    buf: Vec<u8>,\n    start: usize,\n    end: usize,\n    /// Mesto u tekstu, kao da rupe nema.\n    cursor: usize,\n}\n\nconst MIN_GAP: usize = 4;\n\nimpl Editor {\n    pub fn new(text: &str) -> Self {\n        // Rupa je na početku, a tekst odmah iza nje.\n        let mut buf = vec![0; MIN_GAP];\n        buf.extend_from_slice(text.as_bytes());\n        Self {\n            buf,\n            start: 0,\n            end: MIN_GAP,\n            cursor: 0,\n        }\n    }\n\n    pub fn len(&self) -> usize {\n        self.buf.len() - (self.end - self.start)\n    }\n\n    pub fn is_empty(&self) -> bool {\n        self.len() == 0\n    }\n\n    /// Kursor se samo zapamti. Rupa kreće tek kad treba nešto izmeniti.\n    pub fn move_to(&mut self, at: usize) {\n        // Mesto iza rupe je u nizu dalje za njenu širinu.\n        let gap = self.end - self.start;\n        let place = if at < self.start { at } else { at + gap };\n        // Kraj teksta, ili bajt kojim neki znak počinje.\n        let first = self.buf.get(place).is_none_or(|&b| starts_char(b));\n        assert!(at <= self.len() && first, \"usred znaka\");\n        self.cursor = at;\n    }\n\n    /// Dovodi rupu do kursora: pomera se samo ono što je između njih.\n    fn bring_gap(&mut self) {\n        let (at, start, end) = (self.cursor, self.start, self.end);\n        if at < start {\n            let count = start - at;\n            self.buf.copy_within(at..start, end - count);\n            (self.start, self.end) = (at, end - count);\n        } else {\n            let count = at - start;\n            self.buf.copy_within(end..end + count, start);\n            (self.start, self.end) = (at, end + count);\n        }\n    }\n\n    /// Rupa je premala, pa se pravi nova, srazmerna tekstu.\n    fn grow(&mut self) {\n        let gap = MIN_GAP + self.len() / 4;\n        let mut bigger = Vec::with_capacity(self.len() + gap);\n        bigger.extend_from_slice(&self.buf[..self.start]);\n        bigger.resize(self.start + gap, 0);\n        bigger.extend_from_slice(&self.buf[self.end..]);\n        self.buf = bigger;\n        self.end = self.start + gap;\n    }\n\n    pub fn insert(&mut self, c: char) {\n        self.bring_gap();\n        let mut space = [0; 4];\n        // Znak je od jednog do četiri bajta, i svi idu zajedno.\n        let bytes = c.encode_utf8(&mut space).as_bytes();\n        if self.end - self.start < bytes.len() {\n            self.grow();\n        }\n        let after = self.start + bytes.len();\n        self.buf[self.start..after].copy_from_slice(bytes);\n        self.start = after;\n        self.cursor = after;\n    }\n\n    /// Briše znak levo od kursora. `false` ako ga nema.\n    pub fn backspace(&mut self) -> bool {\n        self.bring_gap();\n        let before = &self.buf[..self.start];\n        let Some(at) = before.iter().rposition(|&b| starts_char(b)) else {\n            return false;\n        };\n        // Ništa se ne briše: rupa se proširi preko bajtova tog znaka.\n        (self.start, self.cursor) = (at, at);\n        true\n    }\n\n    /// Dva dela teksta, bez ijedne kopije. Dovoljno za upis u datoteku.\n    pub fn halves(&self) -> (&[u8], &[u8]) {\n        (&self.buf[..self.start], &self.buf[self.end..])\n    }\n\n    pub fn text(&self) -> String {\n        let (before, after) = self.halves();\n        // Provera prolazi kroz ceo tekst, jer Vec<u8> ne obećava UTF-8.\n        String::from_utf8([before, after].concat()).expect(\"celi znaci\")\n    }\n}\n\n/// U UTF-8 svaki bajt oblika 10xxxxxx nastavlja znak; ostali ga počinju.\nfn starts_char(byte: u8) -> bool {\n    byte & 0b1100_0000 != 0b1000_0000\n}\n",
  "lines": "pub struct Editor {\n    /// Uvek bar jedan red; znak za nov red se ne čuva.\n    rows: Vec<String>,\n    row: usize,\n    /// Mesto u redu, u bajtovima.\n    col: usize,\n}\n\nimpl Editor {\n    pub fn new(text: &str) -> Self {\n        Self {\n            rows: text.split('\\n').map(str::to_string).collect(),\n            row: 0,\n            col: 0,\n        }\n    }\n\n    pub fn move_to(&mut self, row: usize, col: usize) {\n        assert!(self.rows[row].is_char_boundary(col), \"usred znaka\");\n        (self.row, self.col) = (row, col);\n    }\n\n    pub fn insert(&mut self, c: char) {\n        if c == '\\n' {\n            // Red se deli na dva, a svi redovi ispod se pomere za jedan.\n            let rest = self.rows[self.row].split_off(self.col);\n            self.row += 1;\n            self.rows.insert(self.row, rest);\n            self.col = 0;\n            return;\n        }\n        // Isto što i u jednom String-u, ali je ostatak samo do kraja reda.\n        self.rows[self.row].insert(self.col, c);\n        self.col += c.len_utf8();\n    }\n\n    /// Briše znak levo od kursora. `false` ako ga nema.\n    pub fn backspace(&mut self) -> bool {\n        let before = &self.rows[self.row][..self.col];\n        if let Some(c) = before.chars().next_back() {\n            self.col -= c.len_utf8();\n            self.rows[self.row].remove(self.col);\n            return true;\n        }\n        if self.row == 0 {\n            return false;\n        }\n        // Na početku reda briše se prelom: red se dopiše na prethodni.\n        let rest = self.rows.remove(self.row);\n        self.row -= 1;\n        self.col = self.rows[self.row].len();\n        self.rows[self.row].push_str(&rest);\n        true\n    }\n\n    pub fn text(&self) -> String {\n        self.rows.join(\"\\n\")\n    }\n}\n",
  "string": "pub struct Editor {\n    text: String,\n    /// Mesto kursora u bajtovima, uvek na granici između dva znaka.\n    cursor: usize,\n}\n\nimpl Editor {\n    pub fn new(text: &str) -> Self {\n        Self {\n            text: text.to_string(),\n            cursor: 0,\n        }\n    }\n\n    pub fn move_to(&mut self, at: usize) {\n        assert!(self.text.is_char_boundary(at), \"usred znaka\");\n        self.cursor = at;\n    }\n\n    pub fn insert(&mut self, c: char) {\n        // Ceo ostatak teksta prvo odlazi udesno, da napravi mesto.\n        self.text.insert(self.cursor, c);\n        self.cursor += c.len_utf8();\n    }\n\n    /// Briše znak levo od kursora. `false` ako ga nema.\n    pub fn backspace(&mut self) -> bool {\n        let before = &self.text[..self.cursor];\n        let Some(c) = before.chars().next_back() else {\n            return false;\n        };\n        self.cursor -= c.len_utf8();\n        // A sada ceo ostatak ide ulevo, da popuni prazninu.\n        self.text.remove(self.cursor);\n        true\n    }\n\n    pub fn text(&self) -> String {\n        self.text.clone()\n    }\n}\n"
 },
 "bench": {
  "kucanje": [
   {
    "n": 100,
    "string": 9722.778,
    "lines": 10184.534,
    "gap": 10357.234
   },
   {
    "n": 1000,
    "string": 21089.708,
    "lines": 9596.366,
    "gap": 10375.95
   },
   {
    "n": 10000,
    "string": 161440.399,
    "lines": 10614.453,
    "gap": 10372.686
   },
   {
    "n": 100000,
    "string": 1798964.478,
    "lines": 10612.922,
    "gap": 10363.829
   },
   {
    "n": 1000000,
    "string": 26015561.523,
    "lines": 10616.518,
    "gap": 10367.957
   }
  ],
  "skakanje": [
   {
    "n": 100,
    "string": 12516.256,
    "lines": 14057.122,
    "gap": 13481.3
   },
   {
    "n": 1000,
    "string": 26856.344,
    "lines": 14099.747,
    "gap": 23052.09
   },
   {
    "n": 10000,
    "string": 155877.047,
    "lines": 14232.058,
    "gap": 111181.344
   },
   {
    "n": 100000,
    "string": 1707544.625,
    "lines": 14026.159,
    "gap": 1532077
   },
   {
    "n": 1000000,
    "string": 26067753,
    "lines": 15326.002,
    "gap": 22012617
   }
  ],
  "jedan_red": [
   {
    "n": 100,
    "string": 9725.576,
    "lines": 10630.239,
    "gap": 10370.755
   },
   {
    "n": 1000,
    "string": 21252.352,
    "lines": 22461.588,
    "gap": 10360.698
   },
   {
    "n": 10000,
    "string": 158288.223,
    "lines": 158687.851,
    "gap": 10357.035
   },
   {
    "n": 100000,
    "string": 1796125.61,
    "lines": 1799280.029,
    "gap": 10360.964
   },
   {
    "n": 1000000,
    "string": 26273566.406,
    "lines": 25932152.344,
    "gap": 10357.301
   }
  ],
  "citanje": [
   {
    "n": 100,
    "string": 24.045,
    "lines": 35.325,
    "gap": 109.845,
    "raw": 27.684
   },
   {
    "n": 1000,
    "string": 44.729,
    "lines": 108.006,
    "gap": 826.763,
    "raw": 53.461
   },
   {
    "n": 10000,
    "string": 247.615,
    "lines": 877.726,
    "gap": 7675.482,
    "raw": 297.131
   },
   {
    "n": 100000,
    "string": 4461.064,
    "lines": 14665.271,
    "gap": 140076.219,
    "raw": 4667.1
   },
   {
    "n": 1000000,
    "string": 141697.766,
    "lines": 173933.406,
    "gap": 1582700.75,
    "raw": 74536.102
   }
  ],
  "memorija": [
   {
    "n": 100,
    "string": 1,
    "lines": 1.77,
    "gap": 1.085
   },
   {
    "n": 1000,
    "string": 1.818,
    "lines": 1.381,
    "gap": 1.145
   },
   {
    "n": 10000,
    "string": 1.98,
    "lines": 1.604,
    "gap": 1.239
   },
   {
    "n": 100000,
    "string": 1.998,
    "lines": 1.477,
    "gap": 1.249
   },
   {
    "n": 1000000,
    "string": 2,
    "lines": 1.378,
    "gap": 1.25
   }
  ]
 },
 "concepts": []
};
