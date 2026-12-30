//! Prvo mesto: za svako slovo se pamti gde je viđeno, ili da se ponovilo.

/// Tekst se čita jednom, a na kraju se bira najmanje od 26 mesta.
pub fn first_uniq_char(s: String) -> i32 {
    // obe oznake su negativne, pa se ne mešaju sa mestima
    const NONE: i32 = -1;
    const MANY: i32 = -2;
    let mut place = [NONE; 26];
    for (i, letter) in s.bytes().enumerate() {
        let seen = &mut place[usize::from(letter - b'a')];
        // drugo pojavljivanje zauvek precrta slovo
        *seen = if *seen == NONE { i as i32 } else { MANY };
    }
    // ostaju samo slova viđena jednom; među njima je najranije
    place.into_iter().filter(|&p| p >= 0).min().unwrap_or(-1)
}
