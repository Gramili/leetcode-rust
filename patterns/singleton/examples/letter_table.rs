//! Tabela za prevođenje ćirilice u latinicu: napravi se pri prvoj
//! upotrebi, i samo tada.
use std::collections::HashMap;
use std::sync::LazyLock;

/// Singleton: tabela koja je u celom programu ista.
struct Letters {
    map: HashMap<char, &'static str>,
}

/// Zatvorenje se izvrši kad neko prvi put pristupi tabeli.
static LETTERS: LazyLock<Letters> = LazyLock::new(|| {
    println!("pravim tabelu");
    let from = "абвгдђежзијклљмнњопрстћуфхцчџш".chars();
    let to = "a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c \
              č dž š";
    Letters {
        map: from.zip(to.split_whitespace()).collect(),
    }
});

impl Letters {
    /// Slovo koje nije u tabeli prelazi neizmenjeno.
    fn convert(&self, text: &str) -> String {
        let mut out = String::new();
        for letter in text.chars() {
            match self.map.get(&letter) {
                Some(latin) => out.push_str(latin),
                None => out.push(letter),
            }
        }
        out
    }
}

fn to_latin(text: &str) -> String {
    // Izgleda kao obična vrednost; prvi pristup pravi tabelu.
    LETTERS.convert(text)
}

fn main() {
    println!("program radi");
    println!("{}", to_latin("њива")); // prvi pristup
    println!("{}", to_latin("џеп 2")); // tabela postoji
    println!("slova: {}", LETTERS.map.len());
}
