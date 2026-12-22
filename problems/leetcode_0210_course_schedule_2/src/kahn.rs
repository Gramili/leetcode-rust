//! Kanov algoritam: ko više nikoga ne čeka, ide na kraj redosleda, a onda
//! otključava one koji su čekali njega. Redosled je ujedno i red čekanja.
//! Vreme O(n + e); memorija O(n + e).

pub fn find_order(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> Vec<i32> {
    let n = num_courses as usize;
    // Par [a, b] znači: b ide pre a. Strelica je zato od b ka a.
    let mut start = vec![0u32; n + 1];
    let mut waiting = vec![0u32; n];
    for pair in &prerequisites {
        start[pair[1] as usize] += 1;
        waiting[pair[0] as usize] += 1;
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

    // Levo od `head` su obrađeni, a od njega udesno oni koji čekaju red.
    let mut order = Vec::with_capacity(n);
    order.extend((0..num_courses).filter(|&c| waiting[c as usize] == 0));
    let mut head = 0;
    while head < order.len() {
        let b = order[head] as usize;
        head += 1;
        for &a in &unlocks[start[b] as usize..start[b + 1] as usize] {
            waiting[a as usize] -= 1;
            // Poslednji uslov je upravo ispunjen.
            if waiting[a as usize] == 0 {
                order.push(a as i32);
            }
        }
    }
    // Iz kruga niko ne uđe u redosled, pa nedopunjen redosled ne važi.
    if order.len() < n {
        order.clear();
    }
    order
}
