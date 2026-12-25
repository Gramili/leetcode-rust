//! Monotoni stek: veće slovo se skida kad ga posle toga ima još.

/// Stek je najbolji odgovor za pročitani deo koji sme da se dopuni.
pub fn remove_duplicate_letters(s: String) -> String {
    const NONE: usize = usize::MAX; // tog slova nema u tekstu
    let slot = |b: u8| usize::from(b - b'a');

    let mut last = [NONE; 26]; // poslednje mesto svakog slova
    for (i, b) in s.bytes().enumerate() {
        last[slot(b)] = i;
    }
    let distinct = last.iter().filter(|&&i| i != NONE).count();

    let mut stack = Vec::with_capacity(distinct);
    let mut used = 0_u32; // skup slova koja su trenutno na steku
    for (i, b) in s.bytes().enumerate() {
        if used & (1 << slot(b)) != 0 {
            continue; // ono na steku već stoji na boljem mestu
        }
        while let Some(&top) = stack.last() {
            // manje slovo ostaje, a ostaje i ono kog više neće biti
            if top < b || last[slot(top)] < i {
                break;
            }
            stack.pop();
            used &= !(1 << slot(top));
        }
        stack.push(b);
        used |= 1 << slot(b);
        // sva slova su tu: svako sledeće bi samo bilo preskočeno
        if stack.len() == distinct {
            break;
        }
    }
    String::from_utf8(stack).expect("samo mala slova")
}
