//! Rekurzija koja ulazi samo u podele gde delovi imaju ista slova.
//! Vreme O(5ⁿ) u najgorem slučaju, dodatna memorija O(n).

pub fn is_scramble(s1: String, s2: String) -> bool {
    /// Svako slovo ima svoja četiri bita, pa zbir pamti koliko je kojih.
    fn weight(letter: u8) -> i128 {
        1 << (4 * (letter - b'a'))
    }

    fn same(a: &[u8], b: &[u8]) -> bool {
        // Jednaki delovi su gotovi; ovde staje i jedno jednako slovo.
        if a == b {
            return true;
        }
        let n = a.len();
        // Slova početka a minus slova početka b, odnosno kraja b. Nula je
        // znak da su slova ista.
        let (mut kept, mut swapped) = (0, 0);
        (1..n).any(|k| {
            // Za sledeće k u oba dela ulazi samo po jedno novo slovo, pa
            // se razlika dopuni, umesto da se broji ispočetka.
            kept += weight(a[k - 1]) - weight(b[k - 1]);
            swapped += weight(a[k - 1]) - weight(b[n - k]);

            let (left, right) = a.split_at(k);
            // U rekurziju se ulazi samo kad je razlika nula. Mešanje ne
            // menja slova, pa je bez toga odgovor sigurno „ne“.
            let keeps = || same(left, &b[..k]) && same(right, &b[k..]);
            let swaps = || {
                let (front, back) = b.split_at(n - k);
                same(left, back) && same(right, front)
            };
            kept == 0 && keeps() || swapped == 0 && swaps()
        })
    }

    same(s1.as_bytes(), s2.as_bytes())
}
