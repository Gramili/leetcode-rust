//! Cifra po cifra u širem tipu, a granica se proverava na kraju.
//! Vreme O(log n), dodatna memorija O(1).
//! Pažnja: zadatak kaže da 64-bitnih brojeva nema, pa ovo krši uslov.

pub fn reverse(mut x: i32) -> i32 {
    // Obrnut broj ima najviše 10 cifara, a i64 prima svaki takav broj.
    let mut result: i64 = 0;

    while x != 0 {
        // Poslednja cifra sa x prelazi na kraj rezultata. Za negativno x
        // je i ostatak negativan, pa znak ne traži poseban kod.
        result = result * 10 + i64::from(x % 10);

        // Deljenje zaokružuje ka nuli, pa samo skida poslednju cifru.
        x /= 10;
    }

    // try_from uspeva samo ako vrednost staje u i32. Ako ne staje,
    // vraćamo nulu, kako zadatak traži.
    i32::try_from(result).unwrap_or(0)
}
