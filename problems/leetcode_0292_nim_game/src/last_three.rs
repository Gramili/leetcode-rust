//! Od najmanje gomile naviše: pamte se ishodi za tri prethodne gomile.

/// Ishod zavisi samo od tri manje gomile, pa ostale ne moraju da se čuvaju.
pub fn can_win_nim(n: i32) -> bool {
    // ishodi za gomile 0, 1 i 2; prazna gomila je poraz onoga ko je na redu
    let (mut a, mut b, mut c) = (false, true, true);
    for _ in 0..n {
        // dobija se ako bar jedna od tri manje gomile obara protivnika
        let next = !(a && b && c);
        (a, b, c) = (b, c, next);
    }
    // posle n koraka a je ishod baš za gomilu od n
    a
}
