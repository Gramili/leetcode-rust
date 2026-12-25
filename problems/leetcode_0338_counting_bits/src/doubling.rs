//! Udvostručavanje: gotov početak se prepiše iza sebe, uvećan za jedan.
//! Vreme O(n), bez dodatne memorije osim odgovora.

pub fn count_bits(n: i32) -> Vec<i32> {
    let mut answer = vec![0; n as usize + 1];
    // Gotovo je prvih `done` mesta; `done` je uvek stepen dvojke.
    let mut done = 1;
    while done < answer.len() {
        let (ready, rest) = answer.split_at_mut(done);
        // Broj done + i je i, sa još jednom jedinicom na vrhu. Kad ispred
        // kraja nema mesta za ceo komad, zip stane sam.
        for (new, old) in rest.iter_mut().zip(ready) {
            *new = *old + 1;
        }
        done *= 2;
    }
    answer
}
