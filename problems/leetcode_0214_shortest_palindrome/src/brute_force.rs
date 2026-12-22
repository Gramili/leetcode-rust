//! Gruba sila: probaj početke od najdužeg, dok se ne nađe palindrom.

/// Početak koji je palindrom ostaje kakav jeste. Ono iza njega se obrne i
/// dopiše ispred, pa duži početak znači kraći dodatak.
pub fn shortest_palindrome(s: String) -> String {
    let bytes = s.as_bytes();
    let is_palindrome = |part: &[u8]| {
        let (left, right) = part.split_at(part.len() / 2);
        // srednje slovo neparnog dela ostane bez para, i ne smeta
        left.iter().eq(right.iter().rev().take(left.len()))
    };
    // prazan početak je uvek palindrom, pa pretraga sigurno uspe
    let kept = (0..=bytes.len())
        .rev()
        .find(|&len| is_palindrome(&bytes[..len]))
        .unwrap_or(0);
    // ostatak unazad, pa ceo s
    let mut result = Vec::with_capacity(2 * bytes.len() - kept);
    result.extend(bytes[kept..].iter().rev());
    result.extend(bytes);
    // samo ASCII slova, pa je rezultat sigurno ispravan tekst
    String::from_utf8(result).unwrap()
}
