//! Posle jednog koraka ostaje najviše 810, a za to je odgovor u tabeli.

/// Jedan zbir kvadrata i jedno čitanje, za svaki ulaz.
pub fn is_happy(n: i32) -> bool {
    /// Zbir kvadrata cifara; `const`, da bi radio i pri prevođenju.
    const fn step(mut n: usize) -> usize {
        let mut sum = 0;
        while n > 0 {
            let digit = n % 10;
            sum += digit * digit;
            n /= 10;
        }
        sum
    }

    // deset cifara po najviše 9 · 9 daje 810; mesto 0 se ne koristi
    const HAPPY: [bool; 811] = {
        let mut happy = [false; 811];
        let mut start = 1;
        while start < happy.len() {
            // svaki lanac se prati do kraja: do 1 ili do 4
            let mut at = start;
            while at != 1 && at != 4 {
                at = step(at);
            }
            happy[start] = at == 1;
            start += 1;
        }
        happy
    };

    // broj je srećan tačno kad je srećan njegov sledbenik
    HAPPY[step(n as usize)]
}
