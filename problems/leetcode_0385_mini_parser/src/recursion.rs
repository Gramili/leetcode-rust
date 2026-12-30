//! Rekurzija sa jednim zajedničkim mestom u tekstu: svaki poziv pročita
//! tačno jednu stavku i ostavi mesto odmah iza nje.
//! Vreme O(n), dodatna memorija O(d), gde je d najveća dubina.

use leetcode_types::NestedInteger;

pub fn deserialize(s: String) -> NestedInteger {
    /// Pročita stavku koja počinje na mestu `at`.
    fn item(text: &str, at: &mut usize) -> NestedInteger {
        let bytes = text.as_bytes();
        if bytes[*at] != b'[' {
            // Broj ide do zareza, do zagrade ili do kraja teksta.
            let start = *at;
            while *at < bytes.len() && !matches!(bytes[*at], b',' | b']') {
                *at += 1;
            }
            return NestedInteger::Int(text[start..*at].parse().unwrap());
        }
        // Preskoči otvorenu zagradu.
        *at += 1;
        let mut items = Vec::new();
        while bytes[*at] != b']' {
            if bytes[*at] == b',' {
                *at += 1;
            }
            // Poziv sam pomeri mesto preko cele stavke.
            items.push(item(text, at));
        }
        // Preskoči i zatvorenu, da pozivalac nastavi iza ovog spiska.
        *at += 1;
        NestedInteger::List(items)
    }

    item(&s, &mut 0)
}
