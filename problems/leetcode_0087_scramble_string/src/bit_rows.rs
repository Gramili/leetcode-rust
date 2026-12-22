//! Tabela po dužinama: za deo prvog teksta, svi počeci u drugom odjednom.
//! Vreme O(n⁴ / 64), dodatna memorija O(n²).

pub fn is_scramble(s1: String, s2: String) -> bool {
    let (a, b) = (s1.as_bytes(), s2.as_bytes());
    let n = a.len();

    // fits[len][i] je skup: bit j je 1 ako a[i..i + len] može da postane
    // b[j..j + len]. Slova je najviše 30, pa skup staje u jedan u32.
    let mut fits = vec![[0_u32; 30]; n + 1];

    // Deo od jednog slova odgovara tačno mestima gde je isto slovo u b.
    for (i, &x) in a.iter().enumerate() {
        for (j, &y) in b.iter().enumerate() {
            fits[1][i] |= u32::from(x == y) << j;
        }
    }

    // Duži delovi se sastavljaju od kraćih, pa se ide po dužini.
    for len in 2..=n {
        // Redovi kraćih se čitaju, a red ove dužine se menja.
        let (shorter, rest) = fits.split_at_mut(len);
        let row = &mut rest[0][..=n - len];

        for k in 1..len {
            // Levi deo ima k slova i počinje na i, a desni na i + k.
            let lefts = &shorter[k];
            let rights = &shorter[len - k][k..];
            let parts = lefts.iter().zip(rights);
            for (starts, (left, right)) in row.iter_mut().zip(parts) {
                // Bez zamene: levi deo je na j, a desni na j + k.
                // Pomeranje za k spušta bit j + k tačno na mesto j.
                *starts |= left & (right >> k);
                // Sa zamenom: desni je prvi, na j, a levi iza njega, na
                // j + (len - k).
                *starts |= right & (left >> (len - k));
            }
        }
    }

    // Ceo prvi tekst, ceo drugi: ostao je jedini mogući početak, nula.
    fits[n][0] & 1 == 1
}
