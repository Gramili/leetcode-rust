//! Račun po slučajevima: nizovi se samo prebroje po ostatku pri deljenju
//! sa 3, a ušteda od brisanja se izračuna odjednom.

pub fn strong_password_checker(password: String) -> i32 {
    let bytes = password.as_bytes();
    let has = |kind: fn(&u8) -> bool| bytes.iter().any(kind);
    let kinds = [
        has(u8::is_ascii_lowercase),
        has(u8::is_ascii_uppercase),
        has(u8::is_ascii_digit),
    ];
    let missing = kinds.iter().filter(|found| !**found).count();

    // Prekratka: ubačeni znakovi usput donose vrste i prekidaju niz.
    if bytes.len() < 6 {
        return missing.max(6 - bytes.len()) as i32;
    }

    // Koliko zamena traže svi nizovi, i koliko nizova ima koji ostatak.
    let mut replace = 0;
    let mut with_remainder = [0; 3];
    for same in bytes.chunk_by(|a, b| a == b) {
        if same.len() >= 3 {
            replace += same.len() / 3;
            with_remainder[same.len() % 3] += 1;
        }
    }

    // Višak se mora obrisati. Prvo tamo gde jedno brisanje štedi zamenu.
    let excess = bytes.len().saturating_sub(20);
    let by_one = with_remainder[0].min(excess);
    let left = excess - by_one;
    // Zatim gde štede dva, pa svuda gde štede tri.
    let by_two = with_remainder[1].min(left / 2);
    let left = left - 2 * by_two;
    // Brisanja može biti više nego što ima šta da se uštedi.
    let replace = (replace - by_one - by_two).saturating_sub(left / 3);

    (excess + missing.max(replace)) as i32
}
