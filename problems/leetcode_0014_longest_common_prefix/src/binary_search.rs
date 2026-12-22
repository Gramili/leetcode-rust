//! Binarna pretraga dužine: proveri srednju dužinu, pa odbaci pola.
//! Vreme O(m · n log m), dodatna memorija O(1).

pub fn longest_common_prefix(strs: Vec<String>) -> String {
    let first = strs[0].as_bytes();

    // Prvih low slova je sigurno zajedničko, a više od high sigurno nije.
    let mut low = 0;
    let mut high = first.len();

    while low < high {
        // Zaokruženo naviše: inače bi za high = low + 1 sredina bila low,
        // i petlja se nikad ne bi završila.
        let middle = (low + high).div_ceil(2);

        // Da li sve reči počinju sa prvih middle slova prve reči?
        let shared = strs[1..]
            .iter()
            .all(|word| word.as_bytes().starts_with(&first[..middle]));

        if shared {
            low = middle; // može toliko, a možda i više
        } else {
            high = middle - 1; // ne može ni toliko ni više
        }
    }

    strs[0][..low].to_string()
}
