//! Skup dostižnih zbirova kao bitovi; ceo se pomera za broj odjednom.

/// Da li neki od brojeva zajedno daju tačno polovinu ukupnog zbira.
pub fn can_partition(nums: Vec<i32>) -> bool {
    let total: i32 = nums.iter().sum();
    if total % 2 != 0 {
        return false;
    }
    let half = (total / 2) as usize;
    let words = half / 64 + 1;
    // bit s je 1 kad neki od dosadašnjih brojeva zajedno daju s
    let mut can = vec![0_u64; words];
    can[0] = 1;
    let mut old = vec![0_u64; words];
    // najveći zbir dosad: svi dosadašnji brojevi zajedno
    let mut most = 0;
    for num in nums {
        let num = num as usize;
        // reči iza ove su još prazne, pa se ni ne diraju
        let used = words.min(most / 64 + 1);
        most += num;
        // Čita se kopija od pre ovog broja, pa on ne može da uđe dvaput.
        old[..used].copy_from_slice(&can[..used]);
        // pomeranje za num: cele reči, pa ostatak unutar reči
        let (jump, shift) = (num / 64, num % 64);
        for (to, from) in can.iter_mut().skip(jump).zip(&old[..used]) {
            *to |= from << shift;
        }
        if shift > 0 {
            // gornji bitovi prelaze u sledeću reč
            for (to, from) in can.iter_mut().skip(jump + 1).zip(&old[..used]) {
                *to |= from >> (64 - shift);
            }
        }
        // jednom dostignut zbir ostaje dostižan, pa dalje ne treba
        if can[half / 64] >> (half % 64) & 1 == 1 {
            return true;
        }
    }
    false
}
