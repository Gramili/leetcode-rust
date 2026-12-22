//! Tekst koji se menja na mnogo mesta, na tri načina: jedan `String`, niz
//! komada i rope.

pub mod chunks;
pub mod rope;
pub mod string;

/// Zajednički oblik, za testove i merenje. Mesta su u bajtovima.
pub trait Text {
    type Piece;
    fn open(text: &str) -> Self;
    fn read(&self, at: usize) -> Option<char>;
    fn put(&mut self, at: usize, text: &str);
    fn take_out(&mut self, from: usize, to: usize) -> Self::Piece;
    fn put_back(&mut self, at: usize, piece: Self::Piece);
    /// Obilazi tekst redom, u komadima kakvi jesu.
    fn walk(&self, see: impl FnMut(&str));
    fn whole(&self) -> String;
}

macro_rules! text {
    ([$($generic:tt)*] $name:ty, $piece:ty, |$me:ident, $see:ident| $walk:expr) => {
        impl<$($generic)*> Text for $name {
            type Piece = $piece;
            fn open(text: &str) -> Self {
                Self::new(text)
            }
            fn read(&self, at: usize) -> Option<char> {
                self.char_at(at)
            }
            fn put(&mut self, at: usize, text: &str) {
                self.insert(at, text);
            }
            fn take_out(&mut self, from: usize, to: usize) -> $piece {
                self.cut(from, to)
            }
            fn put_back(&mut self, at: usize, piece: $piece) {
                self.paste(at, piece);
            }
            fn walk(&self, $see: impl FnMut(&str)) {
                let $me = self;
                $walk
            }
            fn whole(&self) -> String {
                self.text()
            }
        }
    };
}
text!([] string::Text, String, |me, see| {
    let mut see = see;
    see(me.as_str());
});
text!([const MAX: usize] chunks::Chunks<MAX>, Vec<String>, |me, see| me.pieces().for_each(see));
text!([const MAX: usize] rope::Rope<MAX>, rope::Rope<MAX>, |me, see| me.each_piece(see));

#[cfg(test)]
mod tests {
    use super::{Text, chunks::Chunks, rope::Rope, string};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
    }

    fn bytes(chars: &[char]) -> usize {
        chars.iter().map(|c| c.len_utf8()).sum()
    }

    /// Merilo je `Vec<char>`: tamo je znak jedno mesto, pa UTF-8 ne smeta.
    /// `check` posle svake izmene gleda oblik strukture.
    fn against_chars<T: Text>(seed: u64, steps: usize, check: impl Fn(&T)) {
        let mut random = Random(seed);
        let mut real: Vec<char> = "dobro jutro\nšta ćeš 🙂\n\nđak".chars().collect();
        let mut mine = T::open(&real.iter().collect::<String>());
        for _ in 0..steps {
            let at = random.below(real.len() + 1);
            match random.below(4) {
                0 => {
                    let long = if random.below(10) == 0 { 60 } else { 4 };
                    let new: Vec<char> = (0..random.below(long))
                        .map(|_| ['a', 'ž', '€', '🙂', '\n'][random.below(5)])
                        .collect();
                    mine.put(bytes(&real[..at]), &new.iter().collect::<String>());
                    real.splice(at..at, new);
                }
                1 => assert_eq!(mine.read(bytes(&real[..at])), real.get(at).copied()),
                kind => {
                    // Isečak se baci, ili se vrati na drugo mesto.
                    let to = at + random.below((real.len() - at).min(20) + 1);
                    let (from, end) = (bytes(&real[..at]), bytes(&real[..to]));
                    let piece = mine.take_out(from, end);
                    let gone: Vec<char> = real.drain(at..to).collect();
                    if kind == 2 {
                        let back = random.below(real.len() + 1);
                        mine.put_back(bytes(&real[..back]), piece);
                        real.splice(back..back, gone);
                    }
                }
            }
            assert_eq!(mine.whole(), real.iter().collect::<String>());
            check(&mine);
        }
    }

    /// Kratki komadi, da se stalno seku i spajaju.
    #[test]
    fn same_as_vec_of_chars() {
        for seed in 1..=30 {
            against_chars::<string::Text>(seed, 1_000, |_| ());
            against_chars::<Chunks<6>>(seed, 1_000, |_| ());
            against_chars::<Rope<6>>(seed, 1_000, balanced);
            against_chars::<Rope<16>>(seed, 1_000, balanced);
            against_chars::<Rope>(seed, 1_000, balanced);
        }
    }

    fn sizes<const MAX: usize>(rope: &Rope<MAX>) -> Vec<usize> {
        let mut sizes = Vec::new();
        rope.each_piece(|piece| sizes.push(piece.len()));
        sizes
    }

    /// Visina kao kod AVL stabla, i najviše tri komada na svakih `MAX`
    /// bajtova: tvrdnje sa stranice, posle svake pojedine izmene.
    fn balanced<const MAX: usize>(rope: &Rope<MAX>) {
        let sizes = sizes(rope);
        let len: usize = sizes.iter().sum();
        assert!(sizes.iter().all(|&s| s <= MAX && (s > 0 || len == 0)));
        assert!(sizes.len() <= 3 * len / MAX + 1, "{sizes:?}");
        let limit = 1.4405 * ((sizes.len() + 1) as f64).log2();
        assert!(f64::from(rope.height()) <= limit, "{sizes:?}");
    }

    /// Tekst se ne usitni ni kad se briše slovo po slovo, svuda po njemu.
    #[test]
    fn erasing_everywhere_does_not_crumble() {
        let mut random = Random(7);
        let mut rope: Rope = Rope::new(&"abcdefgh".repeat(25_000));
        for len in (1..=200_000).rev().take(190_000) {
            let at = random.below(len);
            rope.cut(at, at + 1);
        }
        assert_eq!(rope.text().len(), 10_000);
        balanced(&rope);
    }

    /// Kucanje uvek na istom mestu ne pravi lanac: tvrdnja iz teksta.
    #[test]
    fn typing_at_one_place_stays_balanced() {
        let mut rope = Rope::<6>::new("");
        for at in 0..10_000 {
            rope.insert(at, "x");
        }
        balanced(&rope);
        assert!(rope.height() <= 14, "{}", rope.height());
    }

    /// Četiri primera sa stranice, sa komadima baš kakvi su nacrtani.
    #[test]
    fn page_examples() {
        fn rope(text: &str, change: impl Fn(&mut Rope<6>)) -> Vec<String> {
            let mut rope = Rope::new(text);
            change(&mut rope);
            let mut out = Vec::new();
            rope.each_piece(|piece| out.push(piece.to_string()));
            out
        }
        fn chunks(text: &str, change: impl Fn(&mut Chunks<6>)) -> Vec<String> {
            let mut chunks = Chunks::new(text);
            change(&mut chunks);
            chunks.pieces().map(str::to_string).collect()
        }
        fn first<T: Text>(text: &mut T) {
            assert_eq!(text.read(12), Some('v'));
            text.put(6, "opet ");
            let piece = text.take_out(0, 6);
            text.put_back(11, piece);
        }
        let text = "kiša pada, vuk spava";
        let want = ["opet", " pada", ", ", "kiša ", "vuk", " spava"];
        assert_eq!(rope(text, first), want);
        let want = ["opet", " pada", ", ", "kiša", " vuk", " spava"];
        assert_eq!(chunks(text, first), want);

        fn second<T: Text>(text: &mut T) {
            text.take_out(4, 13);
            assert_eq!(text.read(5), Some('č'));
        }
        let text = "jedan dva tri četiri";
        let want = ["jeda", " č", "etiri"];
        assert_eq!(rope(text, second), want);
        assert_eq!(chunks(text, second), want);

        fn third<T: Text>(text: &mut T) {
            for (at, new) in [(20, "!"), (0, ">"), (21, "!"), (0, ">")] {
                text.put(at, new);
            }
        }
        let text = "prvi red i poslednji";
        let want = [">>p", "rvi ", "red i", " posl", "edn", "ji!!"];
        assert_eq!(rope(text, third), want);
        assert_eq!(chunks(text, third), want);

        fn fourth<T: Text>(text: &mut T) {
            for (at, new) in [(5, "tiho"), (9, " "), (10, "i "), (12, "dugo ")] {
                text.put(at, new);
            }
        }
        let want = ["sneg", " tih", "o i ", "dugo ", "pada"];
        assert_eq!(rope("sneg pada", fourth), want);
        assert_eq!(chunks("sneg pada", fourth), want);
    }

    /// Broj nivoa iz teksta: deset miliona bajtova, 14 nivoa.
    #[test]
    fn height_of_ten_million() {
        let rope: Rope = Rope::new(&"abcde".repeat(2_000_000));
        assert_eq!(rope.height(), 14);
    }

    #[test]
    fn empty_text() {
        fn run<T: Text>() {
            let mut text = T::open("");
            assert_eq!(text.read(0), None);
            let nothing = text.take_out(0, 0);
            text.put_back(0, nothing);
            text.put(0, "šta");
            assert_eq!((text.read(0), text.read(4)), (Some('š'), None));
            assert_eq!(text.read(9), None);
            let all = text.take_out(0, 4);
            assert_eq!(text.whole(), "");
            text.put_back(0, all);
            assert_eq!(text.whole(), "šta");
        }
        run::<string::Text>();
        run::<Chunks>();
        run::<Rope>();
    }

    /// Mesto usred slova je greška u sva tri, a ne pola slova u tekstu.
    #[test]
    fn inside_a_character() {
        fn panics<T: Text>() -> bool {
            std::panic::catch_unwind(|| T::open("šuma").put(1, "x")).is_err()
        }
        assert!(panics::<string::Text>());
        assert!(panics::<Chunks>());
        assert!(panics::<Rope>());
        assert_eq!(Rope::<6>::new("šuma").char_at(1), None);
    }
}
