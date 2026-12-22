//! Cifra po cifra u 32 bita, sa proverom pre svakog koraka.
//! Vreme O(log n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn reverse(mut x: i32) -> i32 {
    let mut result: i32 = 0;

    while x != 0 {
        // Skini poslednju cifru. Ako je x negativno, negativna je i ona.
        let digit = x % 10;
        x /= 10;

        // Napravi mesto za cifru, pa je dodaj. Oba koraka vraćaju None
        // umesto pogrešnog broja ako rezultat ne staje u i32.
        let Some(next) = result
            .checked_mul(10)
            .and_then(|shifted| shifted.checked_add(digit))
        else {
            // Obrnut broj je prevelik ili premali: po zadatku, nula.
            return 0;
        };
        result = next;
    }

    // Sve cifre su prenete, i svaka međuvrednost je bila u granicama.
    result
}
