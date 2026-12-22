//! Svaki prozor postane broj od 20 bitova, a sortiranje spoji jednake.

/// Dva bita po slovu. Prozor koji sklizne za jedno slovo dobije broj iz
/// prethodnog: pomeri, dopiši novo slovo, odseci ono koje je ispalo.
pub fn find_repeated_dna_sequences(s: String) -> Vec<String> {
    const LETTERS: [char; 4] = ['A', 'C', 'T', 'G'];
    const MASK: u32 = (1 << 20) - 1;

    let mut codes = Vec::with_capacity(s.len());
    let mut code = 0;
    for (at, letter) in s.bytes().enumerate() {
        // A 0, C 1, T 2, G 3: toliko vrede bitovi 1 i 2 u ASCII kodu
        let pair = u32::from(letter >> 1) & 3;
        code = ((code << 2) | pair) & MASK;
        // prvih devet slova još ne čine ceo prozor
        if at >= 9 {
            codes.push(code);
        }
    }

    codes.sort_unstable();
    let decode = |code: u32| {
        // prvo slovo prozora je u najvišem paru bitova
        let pairs = (0..10).rev().map(|at| code >> (2 * at) & 3);
        pairs.map(|pair| LETTERS[pair as usize]).collect()
    };
    codes
        .chunk_by(|a, b| a == b)
        // grupa od tri i više jednakih i dalje daje samo jedan tekst
        .filter(|group| group.len() > 1)
        .map(|group| decode(group[0]))
        .collect()
}
