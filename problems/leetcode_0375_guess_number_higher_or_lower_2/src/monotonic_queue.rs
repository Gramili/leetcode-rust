//! Ista tabela, a najbolji pokušaj se nalazi bez pregleda celog dela.

use std::collections::VecDeque;

/// Od granice nadesno je skuplja leva strana, a levo od nje desna.
pub fn get_money_amount(n: i32) -> i32 {
    let n = n as usize;
    // cost[low][high]: novac dovoljan za brojeve od low do high
    let mut cost = vec![vec![0; n + 2]; n + 2];
    // Pokušaji levo od granice, od najjeftinijeg: (cena, broj).
    let mut queue: VecDeque<(i32, usize)> = VecDeque::new();
    for high in 2..=n {
        queue.clear();
        // Najmanji pokušaj kod kog leva strana nije jeftinija od desne.
        let mut split = high;
        for low in (1..high).rev() {
            // Leva strana je porasla, pa granica sme samo ulevo.
            while split > low && cost[low][split - 2] >= cost[split][high] {
                split -= 1;
            }
            // Novi pokušaj ostaje u redu duže od svih ranijih, pa oni
            // koji nisu jeftiniji od njega više nikad ne trebaju.
            let price = low as i32 + cost[low + 1][high];
            while queue.back().is_some_and(|&(old, _)| old >= price) {
                queue.pop_back();
            }
            queue.push_back((price, low));
            // Granica je prešla preko njih: kod njih je skuplja leva.
            while queue.front().is_some_and(|&(_, x)| x >= split) {
                queue.pop_front();
            }
            // Desno od granice cena samo raste, pa je dovoljna ona sama.
            let mut best = split as i32 + cost[low][split - 1];
            if let Some(&(price, _)) = queue.front() {
                best = best.min(price);
            }
            cost[low][high] = best;
        }
    }
    cost[1][n]
}
