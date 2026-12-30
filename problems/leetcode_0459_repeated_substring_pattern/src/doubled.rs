//! Udvojen tekst: s se u s + s nalazi i negde između krajeva.
//! Vreme O(n), dodatna memorija O(n).

pub fn repeated_substring_pattern(s: String) -> bool {
    // U udvojenom tekstu s sigurno stoji na mestu 0 i na mestu n.
    let doubled = s.repeat(2);

    // Bez prvog i poslednjeg slova ta dva pogotka nestaju. Svaki koji
    // ostane znači da je s jednak sebi zavrtenom za manje od n mesta.
    // Pretraga je Two-Way, linearna i u najgorem slučaju.
    doubled[1..doubled.len() - 1].contains(&s)
}
