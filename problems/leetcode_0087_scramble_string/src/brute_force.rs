//! Gruba sila: isprobaj svaku podelu, sa zamenom delova i bez nje.
//! Vreme O(5ⁿ), dodatna memorija O(n).

pub fn is_scramble(s1: String, s2: String) -> bool {
    fn same(a: &[u8], b: &[u8]) -> bool {
        // Jednaki delovi su gotovi. Ovde staje i jedno slovo: ono ne može
        // da se podeli, pa je odgovor samo da li je isto.
        if a == b {
            return true;
        }
        let n = a.len();
        // Oba dela moraju da imaju bar jedno slovo, pa k ide od 1 do n - 1.
        (1..n).any(|k| {
            let (left, right) = a.split_at(k);
            // Bez zamene: levi deo je ostao levo, i u b ima istu dužinu.
            let kept = same(left, &b[..k]) && same(right, &b[k..]);
            // Sa zamenom: levi deo je otišao na kraj, pa b počinje desnim,
            // koji ima n - k slova.
            kept || (same(left, &b[n - k..]) && same(right, &b[..n - k]))
        })
    }

    same(s1.as_bytes(), s2.as_bytes())
}
