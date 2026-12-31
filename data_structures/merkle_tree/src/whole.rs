//! Pošalji sve: druga strana primi sve blokove i uporedi ih redom.
//! Poređenje O(bajtova), promet O(bajtova).

/// Šta se razlikuje, i šta je za to prešlo preko mreže.
pub struct Found {
    pub blocks: Vec<usize>,
    pub bytes: usize,
    pub rounds: usize,
}

/// Obe kopije imaju isti broj blokova.
pub fn diff(mine: &[Vec<u8>], theirs: &[Vec<u8>]) -> Found {
    assert_eq!(mine.len(), theirs.len());
    let mut found = Found {
        blocks: Vec::new(),
        bytes: 0,
        rounds: 1,
    };
    for (i, (a, b)) in mine.iter().zip(theirs).enumerate() {
        // Ceo blok putuje, i kad je isti kao ovdašnji.
        found.bytes += b.len();
        if a != b {
            found.blocks.push(i);
        }
    }
    found
}
