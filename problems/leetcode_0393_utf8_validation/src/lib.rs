//! LeetCode 393: UTF-8 Validation.
//! https://leetcode.com/problems/utf-8-validation/
//!
//! Da li niz bajtova ima oblik zapisa UTF-8: znak zauzima 1 do 4 bajta, a
//! prvi od njih vodećim jedinicama kaže koliko. Niz ima od 1 do 2 * 10^4
//! brojeva od 0 do 255, i od svakog važi samo najnižih 8 bita.
//!
//! Proverava se samo oblik. Pravi UTF-8 odbija i predugačke zapise,
//! surogate i brojeve iznad U+10FFFF; to radi `std::str::from_utf8`.

pub mod automaton;
pub mod counter;
pub mod groups;
pub mod local_rule;

pub type Solution = fn(Vec<i32>) -> bool;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solution); 4] = [
    ("counter", counter::valid_utf8),
    ("groups", groups::valid_utf8),
    ("automaton", automaton::valid_utf8),
    ("local_rule", local_rule::valid_utf8),
];

#[cfg(test)]
mod tests {
    use super::*;

    fn check(data: &[i32], expected: bool) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(solve(data.to_vec()), expected, "{name}: {data:?}");
        }
    }

    /// Uzor koji poredi tekst: binarni zapis svakog bajta i četiri oblika.
    fn by_patterns(data: &[i32]) -> bool {
        const SHAPES: [&[&str]; 4] = [
            &["0"],
            &["110", "10"],
            &["1110", "10", "10"],
            &["11110", "10", "10", "10"],
        ];
        let text: Vec<String> = data.iter().map(|x| format!("{:08b}", x & 255)).collect();
        // reach[i]: prvih i bajtova može da se podeli na cele znakove
        let mut reach = vec![false; text.len() + 1];
        reach[0] = true;
        for i in 0..text.len() {
            for shape in SHAPES {
                let fits = text[i..].len() >= shape.len()
                    && text[i..].iter().zip(shape).all(|(b, p)| b.starts_with(p));
                if reach[i] && fits {
                    reach[i + shape.len()] = true;
                }
            }
        }
        reach[text.len()]
    }

    #[test]
    fn leetcode_examples() {
        check(&[197, 130, 1], true);
        check(&[235, 140, 4], false);
    }

    #[test]
    fn borders() {
        check(&[], true);
        check(&[0], true);
        check(&[127], true);
        // usamljen nastavak
        check(&[128], false);
        check(&[65, 191], false);
        // prekinuta grupa na kraju
        check(&[197], false);
        check(&[230, 151], false);
        check(&[65, 240, 159, 152], false);
        // nov početak usred grupe
        check(&[230, 197, 130], false);
        check(&[197, 197, 130], false);
        // nastavak viška
        check(&[197, 130, 130], false);
        // pet, šest, sedam i osam vodećih jedinica
        check(&[248, 128, 128, 128, 128], false);
        check(&[252, 128, 128, 128, 128, 128], false);
        check(&[254], false);
        check(&[255], false);
        check(&[240, 159, 152, 128], true);
    }

    /// Bitovi iznad osmog se ne gledaju, ni kod negativnih brojeva.
    #[test]
    fn only_the_low_byte() {
        check(&[197 + 256, 130 + 512, 1 + 1024], true);
        check(&[-59, -126, 1], true);
        check(&[128 + 256], false);
    }

    /// Ono što zadatak prihvata, a pravi UTF-8 ne.
    #[test]
    fn stricter_in_real_life() {
        for bytes in [
            &[0xC0, 0xAF][..],         // predugačak zapis znaka '/'
            &[0xE0, 0x80, 0xAF],       // isti znak u tri bajta
            &[0xED, 0xA0, 0x80],       // surogat U+D800
            &[0xF4, 0x90, 0x80, 0x80], // U+110000, preko granice
            &[0xF7, 0xBF, 0xBF, 0xBF], // najveći broj ovog oblika
        ] {
            assert!(std::str::from_utf8(bytes).is_err());
            let data: Vec<i32> = bytes.iter().map(|&b| b.into()).collect();
            check(&data, true);
        }
    }

    /// Svaki pravi znak prolazi, i sve što prođe from_utf8 prolazi i ovde.
    #[test]
    fn every_char() {
        let text: String = ('\0'..=char::MAX).step_by(7).collect();
        for part in text.as_bytes().chunks(19_997) {
            let data: Vec<i32> = part.iter().map(|&b| b.into()).collect();
            let expected = by_patterns(&data);
            check(&data, expected);
            if std::str::from_utf8(part).is_ok() {
                assert!(expected);
            }
        }
        let data: Vec<i32> = text.bytes().map(i32::from).collect();
        check(&data, true);
    }

    /// Svaki niz do četiri bajta, po vrstama, i svaki par bajtova.
    #[test]
    fn all_short() {
        // po dve vrednosti svake vrste, sa krajeva njenog opsega
        const EDGES: [i32; 12] = [
            0x00, 0x7F, 0x80, 0xBF, 0xC0, 0xDF, 0xE0, 0xEF, 0xF0, 0xF7, 0xF8, 0xFF,
        ];
        for len in 0..=4_u32 {
            for mut code in 0..12_usize.pow(len) {
                let data: Vec<i32> = (0..len)
                    .map(|_| {
                        let x = EDGES[code % 12];
                        code /= 12;
                        x
                    })
                    .collect();
                check(&data, by_patterns(&data));
            }
        }
        for a in 0..256 {
            for b in 0..256 {
                check(&[a, b], by_patterns(&[a, b]));
            }
        }
    }

    /// Najduži niz, i jedna greška na svakom mogućem mestu blizu krajeva.
    #[test]
    fn longest_with_one_mistake() {
        let text: String = "aš€😀".chars().cycle().take(8_000).collect();
        let data: Vec<i32> = text.bytes().map(i32::from).collect();
        assert_eq!(data.len(), 20_000);
        check(&data, true);
        let spots = (0..200).chain(9_900..10_100).chain(19_900..20_000);
        for i in spots {
            // znakovi se ponavljaju na svakih 10 bajtova, pa greška ne može
            // da utiče dalje od susedne desetorke; uzor gleda samo okolinu
            let near = (i / 10 * 10_usize).saturating_sub(10)..(i / 10 * 10 + 20).min(20_000);
            for wrong in [0x41, 0x80, 0xC5, 0xE2, 0xF0, 0xF8] {
                let mut broken = data.clone();
                broken[i] = wrong;
                check(&broken, by_patterns(&broken[near.clone()]));
            }
        }
        // granice blokova od 64 bajta, sa celim i prekinutim znakom
        for len in 0..200 {
            check(&data[..len], by_patterns(&data[..len]));
        }
    }
}
