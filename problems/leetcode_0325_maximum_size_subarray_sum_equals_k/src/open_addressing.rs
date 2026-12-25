//! Ista ideja, ali umesto mape sopstvena tabela: niz u kom se sudari
//! rešavaju pomeranjem na sledeće mesto.

/// O(n) očekivano, jedan prolaz.
pub fn max_sub_array_len(nums: Vec<i32>, k: i32) -> i32 {
    // Bar dvaput više mesta nego zbirova, i to stepen dvojke.
    let size = (2 * nums.len() + 2).next_power_of_two();
    let shift = 32 - size.trailing_zeros();
    // (zbir, prvo mesto). Mesta se broje od 1, pa 0 znači prazno.
    let mut table = vec![(0, 0); size];

    // Gde zbir stoji, ili prvo prazno mesto ako ga nema.
    let find = |table: &[(i32, i32)], sum: i32| {
        // množenje izmeša bitove, a uzimaju se gornji
        let mixed = (sum as u32).wrapping_mul(0x9E37_79B9);
        let mut slot = (mixed >> shift) as usize;
        while table[slot].1 != 0 && table[slot].0 != sum {
            slot = (slot + 1) % size;
        }
        slot
    };

    // pre prvog broja zbir je 0, i to je mesto broj 1
    let slot = find(&table, 0);
    table[slot] = (0, 1);
    let (mut sum, mut best) = (0, 0);
    for (x, at) in nums.into_iter().zip(2..) {
        sum += x;
        let slot = find(&table, sum);
        // samo prvo pojavljivanje; kasnija daju kraće delove
        if table[slot].1 == 0 {
            table[slot] = (sum, at);
        }
        // razlika van opsega i32 sigurno nije nijedan raniji zbir
        if let Some(rest) = sum.checked_sub(k) {
            let (_, start) = table[find(&table, rest)];
            if start != 0 {
                best = best.max(at - start);
            }
        }
    }
    best
}
