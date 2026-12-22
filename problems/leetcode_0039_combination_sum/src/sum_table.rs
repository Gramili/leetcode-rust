//! Tabela po zbiru: za svaki zbir spisak kombinacija, broj po broj.
//! Vreme O(h · D), dodatna memorija O(h · D).

pub fn combination_sum(candidates: Vec<i32>, target: i32) -> Vec<Vec<i32>> {
    let target = target as usize;

    // lists[s] su sve kombinacije sa zbirom s, od dosad uzetih brojeva.
    let mut lists: Vec<Vec<Vec<i32>>> = vec![Vec::new(); target + 1];

    // Zbir 0 ima tačno jednu kombinaciju: praznu.
    lists[0].push(Vec::new());

    for x in candidates {
        let step = x as usize;
        // Naviše: lists[sum - step] već sadrži i kombinacije sa x, pa
        // isti broj može da uđe više puta.
        for sum in step..=target {
            for i in 0..lists[sum - step].len() {
                let mut longer = lists[sum - step][i].clone();
                longer.push(x);
                lists[sum].push(longer);
            }
        }
    }

    // Poslednje polje je traženi zbir.
    lists.pop().unwrap()
}
