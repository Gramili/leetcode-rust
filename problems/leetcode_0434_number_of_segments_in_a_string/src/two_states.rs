//! Konačni automat sa dva stanja: između reči ili unutar reči.

pub fn count_segments(s: String) -> i32 {
    #[derive(Clone, Copy)]
    enum State {
        Between,
        Inside,
    }

    let mut count = 0;
    // Pre prvog znaka nema reči, isto kao posle razmaka.
    let mut state = State::Between;
    for byte in s.bytes() {
        state = match (state, byte) {
            // Razmak završava reč, ako je bilo.
            (_, b' ') => State::Between,
            // Prvi znak posle razmaka: jedini prelaz koji broji.
            (State::Between, _) => {
                count += 1;
                State::Inside
            }
            // Reč se samo nastavlja.
            (State::Inside, _) => State::Inside,
        };
    }
    count
}
