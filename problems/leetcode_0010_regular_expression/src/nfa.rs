//! Automat: idi kroz tekst i pamti sva mesta u obrascu na kojima možeš
//! da budeš. Vreme O(m · n), dodatna memorija O(n).

pub fn is_match(s: String, p: String) -> bool {
    /// Da li na mestu j počinje deo sa zvezdicom?
    fn starred(p: &[u8], j: usize) -> bool {
        p.get(j + 1) == Some(&b'*')
    }

    /// Dodaje mesto j i sva mesta do kojih se stiže bez trošenja slova.
    /// Mesta dolaze rastućim redom, pa je ono što nije veće od poslednjeg
    /// već u spisku.
    fn add(p: &[u8], mut j: usize, places: &mut Vec<usize>) {
        while places.last() < Some(&j) {
            places.push(j);
            if !starred(p, j) {
                break;
            }
            // Deo x* sme da se preskoči: nula ponavljanja.
            j += 2;
        }
    }

    let (s, p) = (s.as_bytes(), p.as_bytes());

    // Pre prvog slova: početak obrasca i sve što sme da se preskoči.
    let mut places = Vec::with_capacity(p.len() + 1);
    let mut next = Vec::with_capacity(p.len() + 1);
    add(p, 0, &mut places);

    for &c in s {
        next.clear();
        for &j in &places {
            // Na kraju obrasca nema znaka, pa to mesto ne prima slovo.
            if p.get(j).is_some_and(|&x| x == c || x == b'.') {
                // Zvezdica ostaje na istom delu, običan znak ide dalje.
                add(p, if starred(p, j) { j } else { j + 1 }, &mut next);
            }
        }
        std::mem::swap(&mut places, &mut next);

        // Nijedno mesto nije ostalo, pa ni ostatak teksta ne pomaže.
        if places.is_empty() {
            return false;
        }
    }

    // Uspeh je ako je jedno od mesta kraj obrasca. Ono je najveće.
    places.last() == Some(&p.len())
}
