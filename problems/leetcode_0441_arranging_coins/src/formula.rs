//! Formula: pozitivno rešenje jednačine k² + k = 2n, zaokruženo naniže.
//! Vreme O(1), dodatna memorija O(1).

pub fn arrange_coins(n: i32) -> i32 {
    // Pretvaranje dolazi pre množenja: 8n ne staje u i32 već za n preko
    // 268 miliona. U f64 je 8n + 1 potpuno tačan broj.
    let odd_square = 8.0 * f64::from(n) + 1.0;

    // Za tačno k punih redova je ovo (2k + 1)², i koren je ceo broj. Kad
    // fali jedan novčić, koren je manji za bar 0,00003, a f64 tu razlikuje
    // i sto hiljada puta manje. Zato popravka posle računa nije potrebna.
    let root = odd_square.sqrt();

    // `as i32` odseca decimale, dakle broji samo pune redove.
    ((root - 1.0) / 2.0) as i32
}
