//! Odozdo naviše, u jednom redu: najmanji zbir od svakog polja do dna.
//! Vreme O(n²), dodatna memorija O(1).

pub fn minimum_total(mut triangle: Vec<Vec<i32>>) -> i32 {
    // Sa dna se dalje ne ide, pa je tamo najmanji zbir sam broj. Zato
    // poslednji red može odmah da posluži kao radni.
    let Some(mut best) = triangle.pop() else {
        return 0;
    };

    // Preostali redovi, od predposlednjeg do vrha.
    for row in triangle.iter().rev() {
        for (col, &cost) in row.iter().enumerate() {
            // Oba polja ispod uvek postoje: to su mesta col i col + 1, i
            // oba su još iz donjeg reda. Zbir ide na prvo od njih.
            let pair = &mut best[col..col + 2];
            pair[0] = cost + pair[0].min(pair[1]);
        }
    }

    // Red se skratio na jedno polje, a to je vrh.
    best[0]
}
