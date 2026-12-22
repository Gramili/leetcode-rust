//! Kolona po kolona: uporedi isto mesto u svim rečima, pa tek onda sledeće.
//! Vreme O(m · n), dodatna memorija O(1).

pub fn longest_common_prefix(strs: Vec<String>) -> String {
    let first = strs[0].as_bytes();

    // Slova prve reči su merilo: prefiks ne može da bude duži od nje.
    for (i, letter) in first.iter().enumerate() {
        // get vraća None kad je reč prekratka, a to nije jednako slovu.
        // Zato kraj reči i različito slovo čine jedan isti slučaj.
        let differs = strs[1..]
            .iter()
            .any(|word| word.as_bytes().get(i) != Some(letter));

        if differs {
            // Prvih i kolona je provereno, a kolona i ne valja.
            return strs[0][..i].to_string();
        }
    }

    // Nijedna kolona nije odbijena: cela prva reč je prefiks.
    strs[0].clone()
}
