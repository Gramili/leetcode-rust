//! Dvosmerna pretraga u širinu: talasi kreću sa oba kraja i sreću se.
use std::collections::HashSet;
use std::hash::{BuildHasherDefault, Hasher};
use std::mem;

pub fn ladder_length(begin_word: String, end_word: String, word_list: Vec<String>) -> i32 {
    // Reč je ovde broj, pa je dovoljan jednostavan heš: pomnoži
    // neparnim brojem i spusti gornje bitove dole, u indeks tabele.
    #[derive(Default)]
    struct Mix(u64);
    impl Hasher for Mix {
        fn finish(&self) -> u64 {
            self.0
        }
        fn write(&mut self, _: &[u8]) {
            unreachable!("ključevi su samo u64")
        }
        fn write_u64(&mut self, x: u64) {
            let h = x.wrapping_mul(0x9E37_79B9_7F4A_7C15);
            self.0 = h ^ (h >> 29);
        }
    }
    type Set = HashSet<u64, BuildHasherDefault<Mix>>;
    // Slovo na mestu i zauzima bitove 5i..5i+5; 10 slova staje u 50.
    fn code(word: &str) -> u64 {
        let mut c = 0;
        for (i, b) in word.bytes().enumerate() {
            c |= u64::from(b - b'a') << (5 * i);
        }
        c
    }

    let len = begin_word.len();
    let mut unseen: Set = word_list.iter().map(|w| code(w)).collect();
    let (begin, end) = (code(&begin_word), code(&end_word));
    // Cilj odmah prelazi u svoj talas; ako ga nema, nema ni niza.
    if !unseen.remove(&end) {
        return 0;
    }
    unseen.remove(&begin);
    // Dva talasa: reči do kojih se stiglo sa jedne i sa druge strane.
    let mut front = Set::default();
    front.insert(begin);
    let mut back = Set::default();
    back.insert(end);
    let mut next = Set::default();
    // Broj reči u nizu koji bi se dobio sledećim spajanjem.
    let mut steps = 1;
    while !front.is_empty() && !back.is_empty() {
        // Širi se manji talas: on ima manje reči da isproba.
        if front.len() > back.len() {
            mem::swap(&mut front, &mut back);
        }
        steps += 1;
        next.clear();
        for &word in &front {
            for i in 0..len {
                // Reč bez slova na mestu i; ostaje da se upiše novo.
                let hole = word & !(31 << (5 * i));
                for c in 0..26 {
                    let candidate = hole | c << (5 * i);
                    // Kandidat iz drugog talasa: talasi su se dodirnuli.
                    if back.contains(&candidate) {
                        return steps;
                    }
                    // remove je i provera i oznaka „posećeno“.
                    if unseen.remove(&candidate) {
                        next.insert(candidate);
                    }
                }
            }
        }
        // Novi sloj postaje talas; stari ostaje kao prazan niz za sledeći.
        mem::swap(&mut front, &mut next);
    }
    // Jedan talas je presahnuo pre susreta: puta nema.
    0
}
