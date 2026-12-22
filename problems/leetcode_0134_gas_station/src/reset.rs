//! Pohlepno: kad rezervoar ode u minus, kreće se iznova od sledeće stanice.
//! Vreme O(n), dodatna memorija O(1).

pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {
    // Višak goriva na celom krugu, i u rezervoaru od sadašnjeg početka.
    let (mut total, mut tank) = (0, 0);
    let mut start = 0;

    for (i, (&g, &c)) in gas.iter().zip(&cost).enumerate() {
        let gain = g - c;
        total += gain;
        tank += gain;
        // Od `start` se ne stiže do i + 1, a ni od stanica između.
        if tank < 0 {
            start = i + 1;
            tank = 0;
        }
    }
    // Ako goriva ukupno ima dovoljno, poslednji početak je dobar.
    if total >= 0 { start as i32 } else { -1 }
}
