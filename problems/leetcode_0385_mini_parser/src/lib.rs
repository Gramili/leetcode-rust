//! LeetCode 385: Mini Parser.
//! https://leetcode.com/problems/mini-parser/
//!
//! Tekst je zapis jedne stavke: ili ceo broj, ili spisak stavki u uglastim
//! zagradama, razdvojenih zarezom. Napravi od njega `NestedInteger`. Tekst
//! je uvek ispravan i nema razmaka, dug je najviše 50.000 znakova, a brojevi
//! su od -10⁶ do 10⁶.
//!
//! U 50.000 znakova staje 25.000 zagrada jedna u drugoj.

pub mod open_stack;
pub mod recursion;
pub mod slices;

use leetcode_types::NestedInteger;

pub type Solver = fn(String) -> NestedInteger;

/// Sva rešenja; ime je ime modula, a njega koristi i stranica sa animacijom.
pub const SOLUTIONS: [(&str, Solver); 3] = [
    ("slices", slices::deserialize),
    ("recursion", recursion::deserialize),
    ("open_stack", open_stack::deserialize),
];

/// Oslobodi stavku bez rekurzije, i vrati najveću dubinu spiskova.
///
/// Običan `drop` za svaki nivo otvori nov poziv, pa duboka stavka može da
/// prepuni stack i kad je napravljena bez ijedne rekurzije.
pub fn dismantle(item: NestedInteger) -> usize {
    let mut waiting = vec![(item, 0)];
    let mut deepest = 0;
    while let Some((item, around)) = waiting.pop() {
        if let NestedInteger::List(items) = item {
            deepest = deepest.max(around + 1);
            waiting.extend(items.into_iter().map(|inner| (inner, around + 1)));
        }
    }
    deepest
}

#[cfg(test)]
mod tests {
    use super::*;
    use NestedInteger::{Int, List};
    use leetcode_types::{nested_from, nested_to_string};

    fn check(text: &str, expected: &NestedInteger) {
        for (name, solve) in SOLUTIONS {
            assert_eq!(&solve(text.to_string()), expected, "{name}: {text}");
        }
    }

    #[test]
    fn leetcode_examples() {
        check("324", &Int(324));
        let inner = List(vec![Int(456), List(vec![Int(789)])]);
        check("[123,[456,[789]]]", &List(vec![Int(123), inner]));
    }

    #[test]
    fn only_a_number() {
        for number in [0, 7, -3, 1_000_000, -1_000_000] {
            check(&number.to_string(), &Int(number));
        }
    }

    #[test]
    fn empty_lists() {
        check("[]", &List(vec![]));
        check("[[]]", &List(vec![List(vec![])]));
        check("[[],[]]", &List(vec![List(vec![]), List(vec![])]));
        check("[[],5]", &List(vec![List(vec![]), Int(5)]));
        check("[5,[]]", &List(vec![Int(5), List(vec![])]));
    }

    #[test]
    fn signs_and_neighbours() {
        check("[-1]", &List(vec![Int(-1)]));
        check("[-1,-20,3]", &List(vec![Int(-1), Int(-20), Int(3)]));
        // broj odmah iza zatvorene zagrade i odmah ispred otvorene
        check("[[1],-2,[3]]", &{
            List(vec![List(vec![Int(1)]), Int(-2), List(vec![Int(3)])])
        });
        check("[[[1,2],3],4]", &{
            let two = List(vec![Int(1), Int(2)]);
            List(vec![List(vec![two, Int(3)]), Int(4)])
        });
    }

    /// Najduži pljosnat spisak: 25.000 jednocifrenih brojeva bez jednog.
    #[test]
    fn longest_flat() {
        let text = format!("[{}]", vec!["7"; 24_999].join(","));
        assert_eq!(text.len(), 49_999);
        check(&text, &List(vec![Int(7); 24_999]));
    }

    /// Najdublji dozvoljen tekst. Prva dva rešenja su rekurzivna, pa dobijaju
    /// nit sa velikim stack-om, a stek radi i na običnoj.
    #[test]
    fn deepest_allowed() {
        let text = format!("{}{}", "[".repeat(25_000), "]".repeat(25_000));
        assert_eq!(dismantle(open_stack::deserialize(text.clone())), 25_000);
        let roomy = std::thread::Builder::new().stack_size(64 << 20);
        let run = move || {
            assert_eq!(dismantle(recursion::deserialize(text.clone())), 25_000);
            // Sečenju za punu dubinu bez optimizacija treba desetak sekundi,
            // pa ga na njoj proverava examples/bench.rs.
            let shorter = text[20_000..30_000].to_string();
            assert_eq!(dismantle(slices::deserialize(shorter)), 5_000);
        };
        roomy.spawn(run).unwrap().join().unwrap();
    }

    /// Daleko preko granice zadatka stek i dalje radi.
    #[test]
    fn far_deeper_than_allowed() {
        let (open, close) = ("[1,".repeat(500_000), "]".repeat(500_000));
        let item = open_stack::deserialize(format!("{open}2{close}"));
        assert_eq!(dismantle(item), 500_000);
    }

    #[test]
    fn random_lists() {
        let mut state = 0x2545_F491_4F6C_DD1D_u64;
        let mut next = move |limit: usize| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            ((state >> 20) % limit as u64) as usize
        };
        fn grow(depth: usize, next: &mut impl FnMut(usize) -> usize) -> NestedInteger {
            if depth == 0 || next(3) == 0 {
                let size = 10_usize.pow(next(7) as u32);
                return Int(next(2 * size + 1) as i32 - size as i32);
            }
            List((0..next(5)).map(|_| grow(depth - 1, next)).collect())
        }
        for _ in 0..5_000 {
            let item = grow(7, &mut next);
            // Očekivana stavka je napravljena pre teksta, pa provera ne
            // zavisi ni od jednog čitanja.
            let text = nested_to_string(&item);
            check(&text, &item);
            if let List(items) = item {
                assert_eq!(nested_from(&text), items);
            }
        }
    }
}
