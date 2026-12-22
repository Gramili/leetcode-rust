//! Nađi prvu razliku, preskoči je, a ostatak uporedi odjednom.

/// Do prve razlike su tekstovi isti. Tu mora da bude jedina izmena, pa
/// ostatak posle nje mora da se poklopi tačno.
pub fn is_one_edit_distance(s: String, t: String) -> bool {
    let (s, t) = (s.as_bytes(), t.as_bytes());
    let (long, short) = if s.len() >= t.len() { (s, t) } else { (t, s) };
    if long.len() - short.len() > 1 {
        return false;
    }
    let same_length = long.len() == short.len();
    // prvi par koji se razlikuje; zip staje na kraju kraćeg
    match long.iter().zip(short).position(|(a, b)| a != b) {
        // iste dužine: zamena, pa se preskače po znak u oba teksta
        Some(i) if same_length => long[i + 1..] == short[i + 1..],
        // duži ima znak viška baš na mestu i, i samo u njemu se preskače
        Some(i) => long[i + 1..] == short[i..],
        // razlike nema: dobro je samo ako duži ima jedan znak više na kraju
        None => long.len() == short.len() + 1,
    }
}
