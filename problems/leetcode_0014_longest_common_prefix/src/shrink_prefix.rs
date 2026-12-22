//! Reč po reč: kreni od cele prve reči i skrati je prema svakoj sledećoj.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn longest_common_prefix(strs: Vec<String>) -> String {
    // Pogled na prvu reč. Skraćuje se, ali se slova nikad ne kopiraju.
    let mut prefix = strs[0].as_str();

    for word in &strs[1..] {
        // Koliko se parova slova poklapa od početka, do prve razlike.
        // zip staje i kad se kraća reč potroši.
        let common = prefix
            .bytes()
            .zip(word.bytes())
            .take_while(|(a, b)| a == b)
            .count();

        // Prefiks može samo da se skrati, nikad da poraste.
        prefix = &prefix[..common];

        // Od praznog prefiksa nema kraćeg, pa ostale reči nisu važne.
        if prefix.is_empty() {
            break;
        }
    }

    prefix.to_string()
}
