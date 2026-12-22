//! Zajednički početak i kraj; između njih sme da ostane najviše jedan znak.

/// Meri koliko se tekstovi poklapaju sleva i zdesna. Ako između ta dva dela
/// duže reči ostaje najviše jedan znak, izmena je tačno jedna.
pub fn is_one_edit_distance(s: String, t: String) -> bool {
    let (s, t) = (s.as_bytes(), t.as_bytes());
    let (long, short) = if s.len() >= t.len() { (s, t) } else { (t, s) };
    // jednaki tekstovi su nula izmena, a ne jedna
    if long.len() - short.len() > 1 || long == short {
        return false;
    }
    // zip staje na kraćem, pa nijedan broj ne prelazi njegovu dužinu
    let prefix = long.iter().zip(short).take_while(|(a, b)| a == b).count();
    let back = long.iter().rev().zip(short.iter().rev());
    let suffix = back.take_while(|(a, b)| a == b).count();
    // početak i kraj zajedno pokrivaju sve osim najviše jednog znaka
    prefix + suffix + 1 >= long.len()
}
