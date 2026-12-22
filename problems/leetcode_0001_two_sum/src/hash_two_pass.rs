//! HashMap u dva prolaza: prvo upiši sve, pa za svaki broj traži dopunu.
//! Vreme O(n) u proseku, dodatna memorija O(n).

use std::collections::HashMap;

pub fn two_sum(nums: Vec<i32>, target: i32) -> Vec<i32> {
    // Mapa "broj -> njegov indeks". Broj elemenata znamo unapred, pa odmah
    // tražimo dovoljno mesta da mapa ne bi morala da raste usput.
    let mut index = HashMap::with_capacity(nums.len());

    // Prvi prolaz: zapamti gde se koji broj nalazi.
    for (i, &x) in nums.iter().enumerate() {
        // Ako se broj ponavlja, ostaje zapisan njegov poslednji indeks.
        index.insert(x, i);
    }

    // Drugi prolaz: za svaki broj pitaj mapu da li postoji dopuna.
    for (i, &x) in nums.iter().enumerate() {
        // Iz x + dopuna = target sledi dopuna = target - x.
        let need = target - x;
        match index.get(&need) {
            // U mapi je i sam x. Bez uslova j != i bi se, na primer,
            // broj 11 za target 22 upario sam sa sobom.
            Some(&j) if j != i => return vec![i as i32, j as i32],
            // Dopune nema ili je to isti element: idi na sledeći broj.
            _ => {}
        }
    }

    // Nema para; po uslovima zadatka se ovde ne stiže.
    vec![]
}
