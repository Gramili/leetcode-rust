//! Obrni samo drugu polovinu cifara i uporedi je sa prvom.
//! Vreme O(log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn is_palindrome(mut x: i32) -> bool {
    // Negativan broj nije palindrom zbog minusa. Broj koji se završava
    // nulom morao bi i da počinje nulom, a to važi samo za samu nulu.
    if x < 0 || (x % 10 == 0 && x != 0) {
        return false;
    }

    // Obrnute cifre sa kraja. Nikad ih nema više od polovine plus jedne,
    // pa ni i32 ne može da prekorači.
    let mut half = 0;

    // Dok je levi deo veći, sredina još nije dostignuta.
    while x > half {
        // Cifra sa kraja levog dela prelazi na kraj desnog.
        half = half * 10 + x % 10;
        x /= 10;
    }

    // Paran broj cifara: polovine su jednake. Neparan: srednja cifra je
    // na kraju half, a ona nema para, pa je deljenje sa 10 skida.
    x == half || x == half / 10
}
