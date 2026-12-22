//! Ista rekurzija, ali se svaki odgovor zapiše i sledeći put samo pročita.
//! Vreme O(n⁴), dodatna memorija O(n³).

pub fn is_scramble(s1: String, s2: String) -> bool {
    struct Search<'a> {
        a: &'a [u8],
        b: &'a [u8],
        // Za (dužina, početak u a, početak u b): odgovor, ako se već zna.
        known: Vec<Option<bool>>,
    }

    /// Svako slovo ima svoja četiri bita, pa zbir pamti koliko je kojih.
    fn weight(letter: u8) -> i128 {
        1 << (4 * (letter - b'a'))
    }

    /// Da li `a[i..i + n]` može da postane `b[j..j + n]`.
    fn same(search: &mut Search, i: usize, j: usize, n: usize) -> bool {
        // Odgovor ne zavisi od toga odakle se ovde došlo, pa su tri broja
        // dovoljna da ga nađu.
        let total = search.a.len();
        let place = (n * total + i) * total + j;
        if let Some(answer) = search.known[place] {
            return answer;
        }

        let (a, b) = (&search.a[i..i + n], &search.b[j..j + n]);
        // Isto pitanje za deo: pomeraji oba početka i dužina.
        let mut part = |from_a, from_b, len| {
            let (i, j) = (i + from_a, j + from_b);
            same(search, i, j, len)
        };
        let (mut kept, mut swapped) = (0, 0);
        let answer = a == b
            || (1..n).any(|k| {
                kept += weight(a[k - 1]) - weight(b[k - 1]);
                swapped += weight(a[k - 1]) - weight(b[n - k]);
                // Bez zamene su oba dela u b na istom mestu kao u a, a sa
                // zamenom je levi deo na kraju, a desni na početku.
                let rest = n - k;
                kept == 0 && part(0, 0, k) && part(k, k, rest)
                    || swapped == 0 && part(0, rest, k) && part(k, 0, rest)
            });

        // I „da“ i „ne“ važe zauvek.
        search.known[place] = Some(answer);
        answer
    }

    let n = s1.len();
    let mut search = Search {
        a: s1.as_bytes(),
        b: s2.as_bytes(),
        known: vec![None; (n + 1) * n * n],
    };
    same(&mut search, 0, 0, n)
}
