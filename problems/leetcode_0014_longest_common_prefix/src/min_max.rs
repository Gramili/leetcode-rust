//! Dve krajnje reči: prefiks po abecedi prve i poslednje reči imaju i sve
//! ostale. Vreme O(m · n), dodatna memorija O(1).

pub fn longest_common_prefix(strs: Vec<String>) -> String {
    // Reči se porede po abecedi. Zadatak garantuje bar jednu reč, pa min
    // i max sigurno postoje.
    let low = strs.iter().min().expect("bar jedna reč");
    let high = strs.iter().max().expect("bar jedna reč");

    // Sve reči su po abecedi između ove dve. Ono što je njima zajedničko
    // na početku zajedničko je i svima između.
    let common = low
        .bytes()
        .zip(high.bytes())
        .take_while(|(a, b)| a == b)
        .count();

    low[..common].to_string()
}
