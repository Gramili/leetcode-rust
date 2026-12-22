//! Gruba sila: svi različiti redosledi cele reči, pa provera svakog.

/// Od uređene reči ide na sledeći redosled, dok ih ima.
pub fn generate_palindromes(s: String) -> Vec<String> {
    let mut word = s.into_bytes();
    word.sort_unstable();
    let mut found = Vec::new();
    loop {
        // zadrži samo redosled koji se isto čita sa obe strane
        if word.iter().eq(word.iter().rev()) {
            let text = String::from_utf8(word.clone());
            found.push(text.expect("samo slova"));
        }
        // sledeći redosled cele reči, korakom iz zadatka 31
        let rise = word.windows(2).rposition(|pair| pair[0] < pair[1]);
        let Some(i) = rise else {
            return found;
        };
        let j = word.iter().rposition(|&x| x > word[i]).unwrap();
        word.swap(i, j);
        word[i + 1..].reverse();
    }
}
