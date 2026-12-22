//! Zdesna nalevo: svako slovo se poredi sa onim koje je upravo pročitano.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn roman_to_int(s: String) -> i32 {
    // Vrednost za svaki ASCII znak, sa kodom znaka kao indeksom. Ceo blok
    // se izračuna pri prevođenju, pa pozivi funkcije dobijaju gotov niz.
    const VALUE: [i32; 128] = {
        let mut value = [0; 128];
        value[b'I' as usize] = 1;
        value[b'V' as usize] = 5;
        value[b'X' as usize] = 10;
        value[b'L' as usize] = 50;
        value[b'C' as usize] = 100;
        value[b'D' as usize] = 500;
        value[b'M' as usize] = 1000;
        value
    };

    let mut total = 0;
    // Vrednost slova desno od trenutnog. Desno od poslednjeg nema ničega.
    let mut right = 0;

    for byte in s.bytes().rev() {
        let value = VALUE[usize::from(byte)];

        // Manje slovo ispred većeg se oduzima: I u IV, X u XC.
        total += if value < right { -value } else { value };
        right = value;
    }

    total
}
