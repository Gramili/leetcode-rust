//! Prebroj znakove, izračunaj prvu grupu, pa jednom prođi od početka.

/// Od broja znakova zavisi samo prva grupa; sve ostale imaju k.
pub fn license_key_formatting(s: String, k: i32) -> String {
    let k = k as usize;
    let letters = s.bytes().filter(|&c| c != b'-').count();
    if letters == 0 {
        // same crtice: nema nijedne grupe
        return String::new();
    }
    // koliko još staje u otvorenu grupu; prva dobija ostatak ili celih k
    let mut room = (letters - 1) % k + 1;
    let length = letters + (letters - 1) / k;
    // mesto više, za poslednji probni upis
    let mut key = vec![0_u8; length + 1];
    let mut at = 0;
    for c in s.bytes() {
        let real = c != b'-';
        // grupa je puna, a stigao je još jedan znak: tek sada treba crtica
        let next_group = real & (room == 0);
        // upisuje se uvek, a mesto ostaje zauzeto samo kad je potrebno
        key[at] = b'-';
        at += usize::from(next_group);
        room = if next_group { k } else { room };
        // isto i sam znak: crtica iz ulaza će biti prepisana
        key[at] = c.to_ascii_uppercase();
        at += usize::from(real);
        room -= usize::from(real);
    }
    key.truncate(length);
    String::from_utf8(key).unwrap()
}
