//! Od kraja ka početku: crtica posle svakih k znakova, pa obrtanje.

/// Od kraja su sve grupe pune, pa broj znakova ne mora da se zna unapred.
pub fn license_key_formatting(s: String, k: i32) -> String {
    let k = k as usize;
    // najviše jedna crtica na k znakova, i mesto za poslednji probni upis
    let mut key = vec![0_u8; s.len() + s.len() / k + 1];
    // room: koliko znakova još staje u otvorenu grupu
    let (mut at, mut room) = (0, k);
    for c in s.bytes().rev() {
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
    key.truncate(at);
    key.reverse();
    String::from_utf8(key).unwrap()
}
