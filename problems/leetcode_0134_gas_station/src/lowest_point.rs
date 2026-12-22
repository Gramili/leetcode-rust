//! Najniža tačka zbira: krene se odmah posle mesta gde je zbir najmanji.
//! Vreme O(n), dodatna memorija O(1).

pub fn can_complete_circuit(gas: Vec<i32>, cost: Vec<i32>) -> i32 {
    // Zbir razlika od stanice 0, kao da se krenulo sa praznim rezervoarom
    // i smelo da se ide u minus.
    let mut sum = 0;
    // Najmanji zbir do sada i stanica posle koje je dostignut.
    let (mut lowest, mut after) = (0, 0);

    for (i, (&g, &c)) in gas.iter().zip(&cost).enumerate() {
        sum += g - c;
        // Strogo manje: kod jednakih ostaje raniji, a to je isto mesto
        // na krugu kao i kasniji.
        if sum < lowest {
            lowest = sum;
            after = i + 1;
        }
    }
    // Ukupno gorivo mora da pokrije ceo put, inače kruga nema.
    if sum < 0 {
        return -1;
    }
    // Posle poslednje stanice se kreće od stanice 0.
    (after % gas.len()) as i32
}
