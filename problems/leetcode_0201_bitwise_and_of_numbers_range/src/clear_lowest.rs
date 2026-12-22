//! Od većeg kraja se brišu najniže jedinice dok ne padne do manjeg.

/// Jedan krug ugasi jednu jedinicu koja sigurno nije u odgovoru.
pub fn range_bitwise_and(left: i32, right: i32) -> i32 {
    let mut high = right;
    // uslov je `>`, a ne `!=`: odgovor ume da bude manji od left, i
    // tada se sa njim nikad ne bi izjednačio
    while high > left {
        // high - 1 je isto u opsegu, a na mestu najniže jedinice
        // broja high ima nulu; zato ona mora da se ugasi
        high &= high - 1;
    }
    high
}
