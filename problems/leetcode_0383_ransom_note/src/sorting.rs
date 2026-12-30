//! Sortiranje: dva uređena niza slova, pa jedan prolaz kroz oba.

/// `next` je prvo slovo izvora koje još nije ni potrošeno ni preskočeno.
pub fn can_construct(ransom_note: String, magazine: String) -> bool {
    if ransom_note.len() > magazine.len() {
        return false;
    }
    // tekstovi su predati funkciji, pa sme da ih uredi u mestu
    let mut note = ransom_note.into_bytes();
    let mut source = magazine.into_bytes();
    note.sort_unstable();
    source.sort_unstable();
    let mut next = 0;
    for letter in note {
        // manja slova od traženog ne trebaju ni ostatku poruke
        while next < source.len() && source[next] < letter {
            next += 1;
        }
        if source.get(next) != Some(&letter) {
            return false;
        }
        // ovo slovo je potrošeno
        next += 1;
    }
    true
}
