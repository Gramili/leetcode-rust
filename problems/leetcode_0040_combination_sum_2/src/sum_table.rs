//! Tabela po zbiru: grupa jednakih brojeva po grupa, zbirovi naniže.
//! Vreme O(h · D), dodatna memorija O(h · D).

pub fn combination_sum2(
    // Niz je naš: sme da se sortira na mestu.
    mut candidates: Vec<i32>,
    target: i32,
) -> Vec<Vec<i32>> {
    candidates.sort_unstable();
    let target = target as usize;

    // lists[s] su sve kombinacije sa zbirom s, od dosad uzetih grupa.
    let mut lists: Vec<Vec<Vec<i32>>> = vec![Vec::new(); target + 1];
    lists[0].push(Vec::new());

    // Svaka grupa su svi primerci jednog broja.
    for group in candidates.chunk_by(|a, b| a == b) {
        let x = group[0] as usize;
        // Naniže: manji zbirovi još nemaju x, pa ga kombinacija ne može
        // dobiti dvaput iz iste grupe.
        for sum in (x..=target).rev() {
            // Koliko primeraka uzeti: od jednog do cele grupe.
            for times in 1..=group.len().min(sum / x) {
                let from = sum - times * x;
                for i in 0..lists[from].len() {
                    let mut longer = lists[from][i].clone();
                    longer.extend_from_slice(&group[..times]);
                    lists[sum].push(longer);
                }
            }
        }
    }

    // Poslednje polje je traženi zbir.
    lists.pop().unwrap()
}
