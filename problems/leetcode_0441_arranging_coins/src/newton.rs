//! Njutnova metoda nad k² + k = 2n, samo celim brojevima.
//! Vreme O(log log n), dodatna memorija O(1).

pub fn arrange_coins(n: i32) -> i32 {
    // k redova staje kad je k · (k + 1) <= 2n. U u64 sve staje sa rezervom.
    let twice = 2 * u64::from(n.unsigned_abs());

    // Polazak mora da bude iznad odgovora. Broj sa b binarnih cifara je
    // manji od 2^b, pa mu je koren najviše 2^(b/2), zaokruženo naviše.
    let mut rows = 1_u64 << (twice.ilog2() + 1).div_ceil(2);

    loop {
        // Tangenta na k² + k - 2n seče nulu na (k² + 2n) / (2k + 1).
        let next = (rows * rows + twice) / (2 * rows + 1);
        // Odozgo se samo silazi. Prvi put kad se ne siđe, to je odgovor.
        if next >= rows {
            return rows as i32;
        }
        rows = next;
    }
}
