//! Ceo spisak sortiraj po sređenim slovima, pa su anagrami jedan do drugog.
//! Vreme O(k · n · log(k · n)), dodatna memorija O(k · n).

pub fn group_anagrams(strs: Vec<String>) -> Vec<Vec<String>> {
    // Uz svaku reč stoji ključ: njena slova po abecedi.
    let mut keyed: Vec<(Vec<u8>, String)> = strs
        .into_iter()
        .map(|word| {
            let mut key = word.as_bytes().to_vec();
            key.sort_unstable();
            (key, word)
        })
        .collect();

    // Isti ključevi dolaze jedan pored drugog.
    keyed.sort_unstable();

    let mut groups: Vec<Vec<String>> = Vec::new();
    let mut current: Option<Vec<u8>> = None;
    for (key, word) in keyed {
        // Nov ključ znači da je prethodna grupa gotova.
        if current.as_ref() != Some(&key) {
            groups.push(Vec::new());
            current = Some(key);
        }
        if let Some(group) = groups.last_mut() {
            group.push(word);
        }
    }
    groups
}
