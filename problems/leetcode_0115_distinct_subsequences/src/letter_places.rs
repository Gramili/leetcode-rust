//! Isti red, ali se obilaze samo mesta na kojima se slovo poklapa.
//! Vreme O(m · n) u najgorem slučaju, memorija O(m).

pub fn num_distinct(s: String, t: String) -> i32 {
    let (text, wanted) = (s.as_bytes(), t.as_bytes());
    let (n, m) = (text.len(), wanted.len());
    // Brisanjem se reč ne produžava.
    if n < m {
        return 0;
    }

    // Mesta su brojevi od 1 do m, a 0 znači "nema više". Za svako slovo
    // se pamti njegovo poslednje mesto, a za svako mesto prethodno mesto
    // istog slova. Tako se mesta čitaju otpozadi, bez pretrage.
    let mut last = [0_usize; 256];
    let mut before = vec![0; m + 1];

    // ways[j]: broj načina za prvih j slova tražene reči.
    let mut ways = vec![0_u32; m + 1];
    ways[0] = 1;

    for (i, &letter) in text.iter().enumerate() {
        // Od i + 1 pročitanih slova se sastavlja najviše toliko, pa dalja
        // mesta još ne mogu da prime ništa osim nule. Dodaju se redom.
        if let Some(&added) = wanted.get(i) {
            before[i + 1] = last[usize::from(added)];
            last[usize::from(added)] = i + 1;
        }

        // Posle ovog slova ih ostaje n - i - 1. Mesto sa kog se ni sa
        // svima njima ne stiže do kraja tražene reči više nije potrebno.
        let lowest = (m + i + 1).saturating_sub(n).max(1);

        let mut j = last[usize::from(letter)];
        while j >= lowest {
            // Premotavanje je namerno: odgovor sigurno staje u 32 bita.
            ways[j] = ways[j].wrapping_add(ways[j - 1]);
            j = before[j];
        }
    }

    ways[m] as i32
}
