//! Manacherov algoritam: poluprečnik u svakoj sredini, pa najduži koji
//! dodiruje početak.

/// Traži se samo palindrom od prvog slova, pa sredine iza polovine
/// teksta ne dolaze u obzir.
pub fn shortest_palindrome(s: String) -> String {
    // razdvajač između slova daje sredinu i parnim palindromima
    let mut t = Vec::with_capacity(2 * s.len() + 1);
    t.push(b'#');
    for byte in s.bytes() {
        t.extend([byte, b'#']);
    }
    // sredina je mesto u t; do sredine teksta ih ima n + 1
    let centers = s.len() + 1;
    let mut radius = vec![0; centers];
    // palindrom koji do sada seže najdalje udesno
    let (mut center, mut right) = (0, 0);
    let mut kept = 0;
    for i in 0..centers {
        // levo od te sredine je ogledalo, ali samo do desnog kraja
        let mut r = if i < right {
            radius[2 * center - i].min(right - i)
        } else {
            0
        };
        // sredina nije iza polovine, pa se levi kraj potroši prvi
        while r < i && t[i - r - 1] == t[i + r + 1] {
            r += 1;
        }
        radius[i] = r;
        if i + r > right {
            (center, right) = (i, i + r);
        }
        // r == i znači da palindrom dodiruje početak; dug je r slova
        if r == i {
            kept = r;
        }
    }
    // ostatak unazad, pa ceo s
    let mut result = Vec::with_capacity(2 * s.len() - kept);
    result.extend(s.as_bytes()[kept..].iter().rev());
    result.extend(s.as_bytes());
    // samo ASCII slova, pa je rezultat sigurno ispravan tekst
    String::from_utf8(result).unwrap()
}
