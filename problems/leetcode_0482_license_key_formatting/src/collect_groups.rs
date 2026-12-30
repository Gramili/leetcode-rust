//! Prvo čist tekst bez crtica, pa sečenje na grupe i spajanje.

/// Višak ide u prvu grupu, a ostatak se deli na jednake delove.
pub fn license_key_formatting(s: String, k: i32) -> String {
    let k = k as usize;
    let mut clean = s.replace('-', "");
    clean.make_ascii_uppercase();
    // tekst ima samo ASCII znakove, pa se bajtovi smeju seći bilo gde
    let (first, rest) = clean.as_bytes().split_at(clean.len() % k);
    let mut groups = Vec::new();
    if !first.is_empty() {
        groups.push(first);
    }
    groups.extend(rest.chunks(k));
    String::from_utf8(groups.join(&b'-')).unwrap()
}
