//! Slovo po slovo: najmanje koje sme da bude sledeće, pa isto za ostatak.

/// Sledeće slovo mora da stoji pre poslednje prilike svakog preostalog.
pub fn remove_duplicate_letters(s: String) -> String {
    /// Slova nema u tekstu, ili je već u odgovoru.
    const DONE: usize = usize::MAX;
    let s = s.as_bytes();
    let slot = |i: usize| usize::from(s[i] - b'a');

    let mut last = [DONE; 26];
    for i in 0..s.len() {
        last[slot(i)] = i;
    }

    let mut answer = String::with_capacity(26);
    let mut start = 0;
    loop {
        // iza ovog mesta bi neko preostalo slovo zauvek nestalo
        let limit = last.into_iter().min().unwrap_or(DONE);
        if limit == DONE {
            return answer;
        }
        // među jednakima min_by_key uzima prvo, pa ostaje najduži rep
        let at = (start..=limit)
            .filter(|&i| last[slot(i)] != DONE)
            .min_by_key(|&i| s[i])
            .expect("na mestu limit stoji preostalo slovo");
        answer.push(char::from(s[at]));
        last[slot(at)] = DONE;
        start = at + 1;
    }
}
