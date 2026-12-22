//! Obrni ceo broj računanjem i uporedi ga sa početnim.
//! Vreme O(log n), dodatna memorija O(1).

pub fn is_palindrome(x: i32) -> bool {
    // Minus stoji samo sa leve strane, pa negativan broj ne može da se
    // čita isto sa obe.
    if x < 0 {
        return false;
    }

    // Obrnut broj ne mora da staje u i32: 1999999999 postaje 9999999991.
    let mut reversed: i64 = 0;

    // Petlja troši kopiju, jer nam x treba za poređenje na kraju.
    let mut rest = x;
    while rest > 0 {
        // Poslednja cifra prelazi na kraj obrnutog broja.
        reversed = reversed * 10 + i64::from(rest % 10);
        rest /= 10;
    }

    // Palindrom je broj koji je jednak svom obrnutom zapisu.
    reversed == i64::from(x)
}
