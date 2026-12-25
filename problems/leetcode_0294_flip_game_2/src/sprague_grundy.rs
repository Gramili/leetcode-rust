//! Sprag-Grandi: svaki deo od samih pluseva ima broj, a delovi se spajaju sa XOR.

/// Delovi razdvojeni minusima su nezavisne igre, pa se rešavaju posebno.
pub fn can_win(current_state: String) -> bool {
    let parts = || current_state.split('-').map(str::len);
    let longest = parts().max().unwrap_or(0);

    // grundy[len] je broj igre od len pluseva; za 0 i 1 nema poteza
    let mut grundy = vec![0_u32; longest + 1];
    for len in 2..=longest {
        // bit v je upaljen ako neki potez vodi u igru sa brojem v
        let mut reachable = 0_u64;
        for left in 0..=len - 2 {
            // potez uzme dva plusa i ostavi dve nezavisne igre
            let value = grundy[left] ^ grundy[len - 2 - left];
            reachable |= 1 << value;
        }
        // najmanji broj koji nedostaje je mesto prve nule
        grundy[len] = reachable.trailing_ones();
    }
    // nula je poraz, sve ostalo pobeda onoga ko je na potezu
    parts().fold(0, |all, len| all ^ grundy[len]) != 0
}
