//! Tekst u kome se svaka izmena može poništiti, na tri načina: cela kopija
//! pre svakog koraka, gap buffer sa obrnutim izmenama, i piece table.

pub mod copies;
pub mod inverse;
pub mod pieces;

/// Zajednički oblik, za testove i merenje. Mesta su u bajtovima.
pub trait Editor {
    fn open(text: String) -> Self;
    fn put(&mut self, at: usize, text: &str);
    fn cut(&mut self, from: usize, to: usize);
    fn back(&mut self) -> bool;
    fn whole(&self) -> String;
}

macro_rules! editor {
    ($($name:ty),*) => {$(
        impl Editor for $name {
            fn open(text: String) -> Self {
                Self::new(text)
            }
            fn put(&mut self, at: usize, text: &str) {
                self.insert(at, text);
            }
            fn cut(&mut self, from: usize, to: usize) {
                self.delete(from, to);
            }
            fn back(&mut self) -> bool {
                self.undo()
            }
            fn whole(&self) -> String {
                self.text()
            }
        }
    )*};
}
editor!(copies::Editor, inverse::Editor, pieces::Editor);

#[cfg(test)]
mod tests {
    use super::{Editor, copies, inverse, pieces};

    struct Random(u64);

    impl Random {
        fn below(&mut self, n: usize) -> usize {
            self.0 ^= self.0 << 13;
            self.0 ^= self.0 >> 7;
            self.0 ^= self.0 << 17;
            ((self.0 >> 20) % n as u64) as usize
        }
    }

    const FIRST: &str = "dobro jutro\nšta ćeš 🙂\n\nđak";

    /// Merilo je `Vec<char>` i spisak svih ranijih stanja.
    fn against_chars<E: Editor>(seed: u64, first: &str) {
        let mut random = Random(seed);
        let mut real: Vec<char> = first.chars().collect();
        let (mut before, mut typing) = (Vec::new(), None);
        let mut mine = E::open(first.to_string());
        let bytes = |text: &[char]| -> usize { text.iter().map(|c| c.len_utf8()).sum() };
        for _ in 0..1_500 {
            match random.below(10) {
                0..5 => {
                    // Često se nastavlja tamo gde je kucanje stalo.
                    let at = match typing {
                        Some(at) if random.below(3) > 0 => at,
                        _ => random.below(real.len() + 1),
                    };
                    let words = ["a", "ž", "€", "🙂", "\n", "reč i "];
                    let word = words[random.below(words.len())];
                    mine.put(bytes(&real[..at]), word);
                    if typing != Some(at) {
                        before.push(real.clone());
                    }
                    real.splice(at..at, word.chars());
                    typing = Some(at + word.chars().count());
                }
                5..7 if !real.is_empty() => {
                    let from = random.below(real.len());
                    let to = (from + 1 + random.below(12)).min(real.len());
                    mine.cut(bytes(&real[..from]), bytes(&real[..to]));
                    before.push(real.clone());
                    real.drain(from..to);
                    typing = None;
                }
                _ => {
                    assert_eq!(mine.back(), !before.is_empty());
                    real = before.pop().unwrap_or(real);
                    typing = None;
                }
            }
            assert_eq!(mine.whole(), real.iter().collect::<String>());
        }
        while mine.back() {}
        assert_eq!(mine.whole(), first);
    }

    #[test]
    fn same_as_all_earlier_states() {
        for seed in 1..=25 {
            for first in [FIRST, "", "x"] {
                against_chars::<copies::Editor>(seed, first);
                against_chars::<inverse::Editor>(seed, first);
                against_chars::<pieces::Editor>(seed, first);
            }
        }
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        fn run<E: Editor>() {
            let mut editor = E::open("lep dan svima".to_string());
            editor.cut(4, 7);
            editor.put(4, "grad");
            editor.put(8, "ovi");
            editor.cut(0, 4);
            assert_eq!(editor.whole(), "gradovi svima");
            assert!(editor.back());
            assert_eq!(editor.whole(), "lep gradovi svima");
            // Nastavak kucanja je isti korak, pa odlazi cela reč.
            assert!(editor.back());
            assert_eq!(editor.whole(), "lep  svima");
            assert!(editor.back());
            assert_eq!(editor.whole(), "lep dan svima");
            assert!(!editor.back());
        }
        run::<copies::Editor>();
        run::<inverse::Editor>();
        run::<pieces::Editor>();
    }

    /// Svaka izmena doda najviše dva komada, a kucanje na istom mestu nijedan.
    #[test]
    fn typing_makes_one_piece() {
        let mut editor = pieces::Editor::new("x".repeat(100));
        for k in 0..1_000 {
            editor.insert(50 + k, "a");
        }
        assert_eq!(editor.count(), 3);
        assert!(editor.undo());
        assert_eq!(editor.count(), 1);
        for k in 1..=40 {
            editor.insert(2 * k, "b");
            assert_eq!(editor.count(), 1 + 2 * k);
        }
    }

    /// Delovi izvornog teksta ostaju na istoj adresi, i posle izmena.
    #[test]
    fn original_letters_never_move() {
        let text = "početak sredina kraj".to_string();
        let home = text.as_ptr() as usize;
        let mut editor = pieces::Editor::new(text);
        editor.delete(9, 17);
        editor.insert(0, "novi ");
        let places: Vec<_> = editor.parts().map(|p| p.as_ptr() as usize).collect();
        assert_eq!(places[1..], [home, home + 17]);
        assert_eq!(
            editor.parts().collect::<Vec<_>>(),
            ["novi ", "početak ", "kraj"]
        );
    }

    fn middle<E: Editor>() {
        E::open("šuma".to_string()).put(1, "x");
    }

    #[test]
    #[should_panic]
    fn copies_refuse_half_a_letter() {
        middle::<copies::Editor>();
    }

    #[test]
    #[should_panic(expected = "usred znaka")]
    fn inverse_refuses_half_a_letter() {
        middle::<inverse::Editor>();
    }

    #[test]
    #[should_panic(expected = "usred znaka")]
    fn pieces_refuse_half_a_letter() {
        middle::<pieces::Editor>();
    }

    #[test]
    #[should_panic(expected = "iza kraja")]
    fn past_the_end() {
        pieces::Editor::new("šuma".to_string()).insert(6, "x");
    }
}
