// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "copies": "pub struct Editor {\n    text: String,\n    /// Ceo tekst pre svakog koraka koji može da se poništi.\n    before: Vec<String>,\n    /// Kraj onoga što je upravo otkucano, ako se kucanje nastavlja.\n    typing: Option<usize>,\n}\n\nimpl Editor {\n    pub fn new(text: String) -> Self {\n        Self {\n            text,\n            before: Vec::new(),\n            typing: None,\n        }\n    }\n\n    pub fn insert(&mut self, at: usize, text: &str) {\n        // Slova otkucana jedno za drugim su jedan korak.\n        if self.typing != Some(at) {\n            self.before.push(self.text.clone());\n        }\n        self.text.insert_str(at, text);\n        self.typing = Some(at + text.len());\n    }\n\n    /// Izbacuje bajtove od `from` do `to`.\n    pub fn delete(&mut self, from: usize, to: usize) {\n        self.before.push(self.text.clone());\n        self.text.replace_range(from..to, \"\");\n        self.typing = None;\n    }\n\n    /// Vraća poslednji korak. `false` ako ga nema.\n    pub fn undo(&mut self) -> bool {\n        self.typing = None;\n        let Some(text) = self.before.pop() else {\n            return false;\n        };\n        self.text = text;\n        true\n    }\n\n    pub fn text(&self) -> String {\n        self.text.clone()\n    }\n}\n",
  "inverse": "pub struct Editor {\n    /// Tekst je `buf[..start]`, pa `buf[end..]`. Između je rupa.\n    buf: Vec<u8>,\n    start: usize,\n    end: usize,\n    undo: Vec<Step>,\n    /// Kraj onoga što je upravo otkucano, ako se kucanje nastavlja.\n    typing: Option<usize>,\n}\n\n/// Korak unazad: na mestu `at` izbaci `cut` bajtova i vrati `put`.\nstruct Step {\n    at: usize,\n    cut: usize,\n    put: Vec<u8>,\n}\n\nimpl Editor {\n    pub fn new(text: String) -> Self {\n        let end = text.len();\n        Self {\n            // Rupa je na kraju i prazna; raste pri prvom kucanju.\n            buf: text.into_bytes(),\n            start: end,\n            end,\n            undo: Vec::new(),\n            typing: None,\n        }\n    }\n\n    pub fn insert(&mut self, at: usize, text: &str) {\n        self.replace(at, 0, text.as_bytes());\n        match self.undo.last_mut() {\n            // Nastavak kucanja samo produži poslednji korak.\n            Some(step) if self.typing == Some(at) => step.cut += text.len(),\n            _ => self.undo.push(Step {\n                at,\n                cut: text.len(),\n                put: Vec::new(),\n            }),\n        }\n        self.typing = Some(at + text.len());\n    }\n\n    /// Izbacuje bajtove od `from` do `to`.\n    pub fn delete(&mut self, from: usize, to: usize) {\n        // Izbačeni bajtovi će biti prepisani, pa moraju u spisak.\n        let put = self.replace(from, to - from, &[]);\n        self.undo.push(Step {\n            at: from,\n            cut: 0,\n            put,\n        });\n        self.typing = None;\n    }\n\n    /// Vraća poslednji korak. `false` ako ga nema.\n    pub fn undo(&mut self) -> bool {\n        self.typing = None;\n        let Some(step) = self.undo.pop() else {\n            return false;\n        };\n        // Poništavanje je i samo izmena: rupa mora da dođe do nje.\n        self.replace(step.at, step.cut, &step.put);\n        true\n    }\n\n    /// Jedina izmena teksta. Vraća bajtove koje je izbacila.\n    fn replace(&mut self, at: usize, cut: usize, put: &[u8]) -> Vec<u8> {\n        self.bring_gap(at);\n        let gone = self.buf[self.end..self.end + cut].to_vec();\n        self.end += cut;\n        if self.end - self.start < put.len() {\n            self.grow(put.len());\n        }\n        let after = self.start + put.len();\n        self.buf[self.start..after].copy_from_slice(put);\n        self.start = after;\n        gone\n    }\n\n    fn bring_gap(&mut self, at: usize) {\n        let (start, end) = (self.start, self.end);\n        // Prvi bajt iza mesta `at`; znak ne sme da se preseče.\n        let place = if at < start { at } else { at + end - start };\n        let next = self.buf.get(place);\n        assert!(next.is_none_or(|b| b & 0xC0 != 0x80), \"usred znaka\");\n        if at < start {\n            self.end = end - (start - at);\n            self.buf.copy_within(at..start, self.end);\n        } else {\n            self.end = end + (at - start);\n            self.buf.copy_within(end..self.end, start);\n        }\n        self.start = at;\n    }\n\n    /// Nova rupa je srazmerna tekstu, da se ovo dešava retko.\n    fn grow(&mut self, need: usize) {\n        let len = self.buf.len() - (self.end - self.start);\n        let gap = need + 16 + len / 8;\n        let mut bigger = Vec::with_capacity(len + gap);\n        bigger.extend_from_slice(&self.buf[..self.start]);\n        bigger.resize(self.start + gap, 0);\n        bigger.extend_from_slice(&self.buf[self.end..]);\n        self.buf = bigger;\n        self.end = self.start + gap;\n    }\n\n    pub fn text(&self) -> String {\n        let parts = [&self.buf[..self.start], &self.buf[self.end..]];\n        String::from_utf8(parts.concat()).expect(\"celi znaci\")\n    }\n}\n",
  "pieces": "use std::ops::Range;\n\npub struct Editor {\n    /// Tekst kakav je otvoren. Ne menja se nikad.\n    original: String,\n    /// Sve što je ikad otkucano, redom. Samo se produžava.\n    added: String,\n    /// Tekst koji se vidi: ovi komadi, redom.\n    pieces: Vec<Piece>,\n    undo: Vec<Step>,\n    /// Kraj onoga što je upravo otkucano, i komad u kome je.\n    typing: Option<(usize, usize)>,\n}\n\n#[derive(Clone, Copy)]\nstruct Piece {\n    /// Iz kog je niza: otkucanog ili izvornog.\n    added: bool,\n    start: usize,\n    len: usize,\n}\n\n/// Korak unazad: `count` komada od mesta `first` zameni starim.\nstruct Step {\n    first: usize,\n    count: usize,\n    old: Vec<Piece>,\n}\n\nimpl Editor {\n    pub fn new(original: String) -> Self {\n        let whole = Piece {\n            added: false,\n            start: 0,\n            len: original.len(),\n        };\n        Self {\n            original,\n            added: String::new(),\n            pieces: vec![whole],\n            undo: Vec::new(),\n            typing: None,\n        }\n    }\n\n    pub fn insert(&mut self, at: usize, text: &str) {\n        let start = self.added.len();\n        self.added.push_str(text);\n        let end = at + text.len();\n        let last = self.typing.filter(|&(end, _)| end == at);\n        if let Some((_, i)) = last {\n            // Slova su legla odmah iza prethodnih: komad se produži.\n            self.pieces[i].len += text.len();\n            self.typing = Some((end, i));\n            return;\n        }\n        let new = Piece {\n            added: true,\n            start,\n            len: text.len(),\n        };\n        let i = self.replace(at..at, Some(new));\n        self.typing = Some((end, i));\n    }\n\n    /// Izbacuje bajtove od `from` do `to`.\n    pub fn delete(&mut self, from: usize, to: usize) {\n        // Slova ostaju u svom nizu, samo ih nijedan komad ne pominje.\n        self.replace(from..to, None);\n        self.typing = None;\n    }\n\n    /// Vraća poslednji korak. `false` ako ga nema.\n    pub fn undo(&mut self) -> bool {\n        self.typing = None;\n        let Some(step) = self.undo.pop() else {\n            return false;\n        };\n        let new = step.first..step.first + step.count;\n        self.pieces.splice(new, step.old);\n        true\n    }\n\n    /// Umesto bajtova `cut` dolazi `new`. Vraća njegovo mesto.\n    fn replace(&mut self, cut: Range<usize>, new: Option<Piece>) -> usize {\n        let (first, skip) = self.find(cut.start, (0, 0));\n        let (last, used) = self.find(cut.end, (first, cut.start - skip));\n        let mut parts = Vec::with_capacity(3);\n        if skip > 0 {\n            // Početak presečenog komada ostaje ispred.\n            parts.push(Piece {\n                len: skip,\n                ..self.pieces[first]\n            });\n        }\n        let place = first + parts.len();\n        parts.extend(new);\n        if used > 0 {\n            // A kraj presečenog komada ostaje iza.\n            let Piece { added, start, len } = self.pieces[last];\n            parts.push(Piece {\n                added,\n                start: start + used,\n                len: len - used,\n            });\n        }\n        let count = parts.len();\n        let range = first..last + usize::from(used > 0);\n        let old = self.pieces.splice(range, parts).collect();\n        self.undo.push(Step { first, count, old });\n        place\n    }\n\n    /// Komad u kome je bajt `at`, i koliko je bajtova u njemu ispred.\n    /// `from` je komad od kog se traži, i mesto na kome on počinje.\n    fn find(&self, at: usize, from: (usize, usize)) -> (usize, usize) {\n        let (mut i, mut begin) = from;\n        while let Some(piece) = self.pieces.get(i) {\n            let inside = at - begin;\n            if inside < piece.len {\n                let place = piece.start + inside;\n                let source = self.source(piece);\n                assert!(source.is_char_boundary(place), \"usred znaka\");\n                return (i, inside);\n            }\n            // Početak komada nigde ne piše, pa se dužine sabiraju redom.\n            begin += piece.len;\n            i += 1;\n        }\n        assert!(at == begin, \"iza kraja teksta\");\n        (i, 0)\n    }\n\n    fn source(&self, piece: &Piece) -> &str {\n        if piece.added {\n            &self.added\n        } else {\n            &self.original\n        }\n    }\n\n    /// Delovi teksta redom, bez ijedne kopije.\n    pub fn parts(&self) -> impl Iterator<Item = &str> {\n        self.pieces.iter().map(|piece| {\n            let end = piece.start + piece.len;\n            &self.source(piece)[piece.start..end]\n        })\n    }\n\n    pub fn text(&self) -> String {\n        let len = self.pieces.iter().map(|piece| piece.len).sum();\n        let mut text = String::with_capacity(len);\n        self.parts().for_each(|part| text.push_str(part));\n        text\n    }\n\n    /// Koliko komada ima spisak.\n    pub fn count(&self) -> usize {\n        self.pieces.len()\n    }\n}\n"
 },
 "bench": {
  "izmene": [
   {
    "n": 1000,
    "copies": 144.98,
    "inverse": 71.17,
    "pieces": 390.18
   },
   {
    "n": 10000,
    "copies": 2549.21,
    "inverse": 180.32,
    "pieces": 615.83
   },
   {
    "n": 100000,
    "copies": 30958.49,
    "inverse": 1209.31,
    "pieces": 725.26
   },
   {
    "n": 1000000,
    "copies": null,
    "inverse": 21654.38,
    "pieces": 688.67
   },
   {
    "n": 10000000,
    "copies": null,
    "inverse": 276238.37,
    "pieces": 689.23
   }
  ],
  "ponistavanje": [
   {
    "n": 1000,
    "copies": 35.97,
    "inverse": 73.61,
    "pieces": 142.89
   },
   {
    "n": 10000,
    "copies": 2578.54,
    "inverse": 186.82,
    "pieces": 238.43
   },
   {
    "n": 100000,
    "copies": 4062.52,
    "inverse": 1223.13,
    "pieces": 255.88
   },
   {
    "n": 1000000,
    "copies": null,
    "inverse": 21662,
    "pieces": 267.06
   },
   {
    "n": 10000000,
    "copies": null,
    "inverse": 269563.17,
    "pieces": 263.57
   }
  ],
  "kucanje": [
   {
    "n": 1000,
    "copies": 29.61,
    "inverse": 26.04,
    "pieces": 10.94
   },
   {
    "n": 10000,
    "copies": 161.34,
    "inverse": 28.07,
    "pieces": 8.1
   },
   {
    "n": 100000,
    "copies": 1912.93,
    "inverse": 21.44,
    "pieces": 8.12
   },
   {
    "n": 1000000,
    "copies": 27078.56,
    "inverse": 25.25,
    "pieces": 8.1
   },
   {
    "n": 10000000,
    "copies": 278571.57,
    "inverse": 21.12,
    "pieces": 8.1
   }
  ],
  "citanje": [
   {
    "n": 1000,
    "copies": 59.15,
    "inverse": 114.53,
    "pieces": 2073.83
   },
   {
    "n": 10000,
    "copies": 258.54,
    "inverse": 774.71,
    "pieces": 9115.62
   },
   {
    "n": 100000,
    "copies": 4329.93,
    "inverse": 9857.57,
    "pieces": 14735.02
   },
   {
    "n": 1000000,
    "copies": null,
    "inverse": 238991,
    "pieces": 89308.3
   },
   {
    "n": 10000000,
    "copies": null,
    "inverse": 2716820,
    "pieces": 1784349
   }
  ],
  "memorija": [
   {
    "n": 1000,
    "copies": 923410,
    "inverse": 43861,
    "pieces": 137168
   },
   {
    "n": 10000,
    "copies": 9914982,
    "inverse": 44993,
    "pieces": 186872
   },
   {
    "n": 100000,
    "copies": 100044622,
    "inverse": 56165,
    "pieces": 189920
   },
   {
    "n": 1000000,
    "copies": null,
    "inverse": 168699,
    "pieces": 190112
   },
   {
    "n": 10000000,
    "copies": null,
    "inverse": 1293669,
    "pieces": 190208
   }
  ],
  "komadi": [
   {
    "n": 0,
    "inverse": 21238.3,
    "pieces": 309.03
   },
   {
    "n": 100,
    "inverse": 21612.28,
    "pieces": 432.3
   },
   {
    "n": 1000,
    "inverse": 21433.49,
    "pieces": 1625.82
   },
   {
    "n": 10000,
    "inverse": 21255.06,
    "pieces": 15689.35
   },
   {
    "n": 100000,
    "inverse": 21309.18,
    "pieces": 117370.04
   }
  ]
 },
 "concepts": []
};
