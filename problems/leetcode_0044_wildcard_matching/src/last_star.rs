//! Pohlepno: kad zapne, poslednja zvezdica uzme jedno slovo više.
//! Vreme O(m · n) u najgorem slučaju, dodatna memorija O(1).

pub fn is_match(s: String, p: String) -> bool {
    let (s, p) = (s.as_bytes(), p.as_bytes());
    let (mut i, mut j) = (0, 0);

    // Poslednja zvezdica: mesto u obrascu odmah iza nje, i mesto u tekstu
    // do kog je ona za sada uzela slova.
    let mut star: Option<(usize, usize)> = None;

    while i < s.len() {
        if p.get(j) == Some(&b'*') {
            // Prvo probaj da ne uzme ništa, a zapamti gde se vraća.
            j += 1;
            star = Some((j, i));
        } else if p.get(j).is_some_and(|&x| x == b'?' || x == s[i]) {
            // Slovo odgovara: oba idu dalje.
            i += 1;
            j += 1;
        } else if let Some((after, taken)) = star {
            // Zapelo je. Zvezdica uzima još jedno slovo, pa se sve iza
            // nje proverava ispočetka.
            j = after;
            i = taken + 1;
            star = Some((after, i));
        } else {
            // Nema zvezdice koja bi to popravila.
            return false;
        }
    }

    // Tekst je potrošen; u obrascu smeju da ostanu samo zvezdice.
    p[j..].iter().all(|&x| x == b'*')
}
