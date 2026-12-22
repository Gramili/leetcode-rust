//! Gruba sila: iz svake stanice se odveze ceo krug, dok rezervoar izdrži.
//! Vreme O(n²), dodatna memorija O(1).

pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {
    let n = gas.len();

    'start: for start in 0..n {
        let mut tank = 0;
        // Stanice redom od početne, pa preko kraja niza nazad do nje.
        for i in (start..n).chain(0..start) {
            tank += gas[i] - cost[i];
            // Gorivo je nestalo pre sledeće stanice: ovaj početak ne valja.
            if tank < 0 {
                continue 'start;
            }
        }
        return start as i32;
    }
    -1
}
