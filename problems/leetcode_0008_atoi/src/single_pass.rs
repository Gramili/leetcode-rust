//! Jedan indeks kroz bajtove: razmaci, znak, pa cifre sa zasićenjem.
//! Vreme O(n), dodatna memorija O(1). Izabrano rešenje.

pub fn my_atoi(s: String) -> i32 {
    let bytes = s.as_bytes();
    let mut i = 0;

    // 1. Razmaci. Za indeks van teksta get vraća None, pa petlja sama
    // staje i kad je tekst prazan ili sastavljen samo od razmaka.
    while bytes.get(i) == Some(&b' ') {
        i += 1;
    }

    // 2. Najviše jedan znak. Ovo je if, a ne petlja, pa drugi znak
    // ostaje nepročitan i prekida čitanje cifara.
    let negative = bytes.get(i) == Some(&b'-');
    if negative || bytes.get(i) == Some(&b'+') {
        i += 1;
    }

    // 3. Cifre, sve do prvog bajta koji nije cifra ili do kraja teksta.
    let mut value = 0_i32;
    while let Some(&byte @ b'0'..=b'9') = bytes.get(i) {
        let digit = i32::from(byte - b'0');

        // Pomeri dosadašnje cifre ulevo. Ako ne staje, ostaje granica.
        value = value.saturating_mul(10);

        // Negativan broj se od početka gradi oduzimanjem, jer i32::MIN
        // nema pozitivnog para koji bi na kraju mogao da promeni znak.
        value = if negative {
            value.saturating_sub(digit)
        } else {
            value.saturating_add(digit)
        };
        i += 1;
    }
    value
}
