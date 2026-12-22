//! Obrnut završni red: obilazak u dubinu zapisuje predmet tek kad završi sve
//! što on otključava. Taj zapis, okrenut naopako, jeste traženi redosled.
//! Vreme O(n + e); memorija O(n + e).

pub fn find_order(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> Vec<i32> {
    const NEW: u8 = 0; // još nije viđen
    const ON_PATH: u8 = 1; // na putu kojim se upravo ide
    const DONE: u8 = 2; // završen i zapisan

    let n = num_courses as usize;
    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.
    let mut start = vec![0u32; n + 1];
    for pair in &prerequisites {
        start[pair[1] as usize] += 1;
    }
    // Svi susedi su u jednom nizu. Posle sabiranja start[b] je kraj dela
    // koji pripada predmetu b, a svaki upis ga pomeri za jedno mesto ka
    // početku. Parovi se čitaju unazad, da susedi ostanu u redu iz ulaza.
    let mut end = 0;
    for slot in start.iter_mut() {
        end += *slot;
        *slot = end;
    }
    let mut unlocks = vec![0u32; prerequisites.len()];
    for pair in prerequisites.iter().rev() {
        let slot = &mut start[pair[1] as usize];
        *slot -= 1;
        unlocks[*slot as usize] = pair[0] as u32;
    }

    let mut color = vec![NEW; n];
    // Dokle se stiglo u susedima svakog predmeta.
    let mut next = start.clone();
    let mut path = Vec::new();
    let mut order = Vec::with_capacity(n);
    for root in 0..n {
        if color[root] != NEW {
            continue;
        }
        color[root] = ON_PATH;
        path.push(root);
        while let Some(&b) = path.last() {
            if next[b] == start[b + 1] {
                // Sve što b otključava već je zapisano, pa sme i on.
                color[b] = DONE;
                order.push(b as i32);
                path.pop();
                continue;
            }
            let a = unlocks[next[b] as usize] as usize;
            next[b] += 1;
            if color[a] == ON_PATH {
                // Strelica nazad na sopstveni put je krug.
                return Vec::new();
            }
            if color[a] == NEW {
                color[a] = ON_PATH;
                path.push(a);
            }
        }
    }
    order.reverse();
    order
}
