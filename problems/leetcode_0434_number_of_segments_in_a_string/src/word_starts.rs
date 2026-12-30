//! Broji početke reči: mesta gde znak nije razmak, a prethodni jeste.

pub fn count_segments(s: String) -> i32 {
    let text = s.as_bytes();
    // Prvi znak nema prethodnika, pa se gleda posebno.
    let Some((&first, rest)) = text.split_first() else {
        return 0;
    };
    // Svaki znak uz svog sledećeg; zip staje kad rest istekne.
    // Znak & uvek računa oba uslova, pa u petlji nema grananja.
    // u16 je dovoljan do 131.070 znakova: početak je najviše svaki drugi.
    let later: u16 = text
        .iter()
        .zip(rest)
        .map(|(&prev, &byte)| u16::from((prev == b' ') & (byte != b' ')))
        .sum();
    i32::from(first != b' ') + i32::from(later)
}
