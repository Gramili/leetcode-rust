//! Ostatak pri deljenju sa 16, pa Njutnova metoda i provera kvadrata.
//! Vreme O(log log n), dodatna memorija O(1).

pub fn is_perfect_square(num: i32) -> bool {
    // Svaki kvadrat pri deljenju sa 16 daje ostatak 0, 1, 4 ili 9. Bit na
    // mestu r je jedinica kad je ostatak r dozvoljen.
    const SQUARES: i32 = 0b10_0001_0011;
    if (SQUARES >> (num & 15)) & 1 == 0 {
        return false;
    }

    // Broj sa 2k ili 2k - 1 binarnih cifara je manji od 4^k, pa mu je
    // koren manji od 2^k. Zadatak daje num >= 1, i ilog2 uvek postoji.
    let k = (num.ilog2() + 1).div_ceil(2);

    // Prvi korak, od pretpostavke 2^k: deljenje je ovde pomeranje.
    let mut root = ((1 << k) + (num >> k)) / 2;

    // Broj tačnih cifara se svaki put udvostruči. Za 31 bit su tri koraka
    // uvek dovoljna, i potpun kvadrat tada stoji tačno na svom korenu.
    for _ in 0..3 {
        root = (root + num / root) / 2;
    }

    // Tek sada sme da se množi: posle tri koraka je root najviše 46340, a
    // prve pretpostavke su veće, i njihov kvadrat ne bi stao u i32.
    root * root == num
}
