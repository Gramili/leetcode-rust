//! Skidanje slobodnih (Kanov algoritam): uzmi predmet koji ništa ne čeka,
//! skini ga iz grafa, i ponavljaj. Krug nikad ne ostane bez čekanja.
//! Vreme O(n + e); memorija O(n + e).

pub fn can_finish(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> bool {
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

    // Slobodni su oni koji ništa ne čekaju. Redosled skidanja nije važan,
    // pa je dovoljan običan stek.
    let mut free: Vec<usize> = (0..n).filter(|&c| waiting[c] == 0).collect();
    let mut taken = 0;
    while let Some(b) = free.pop() {
        taken += 1;
        for &a in &unlocks[start[b] as usize..start[b + 1] as usize] {
            let a = a as usize;
            waiting[a] -= 1;
            // Poslednji uslov je upravo ispunjen.
            if waiting[a] == 0 {
                free.push(a);
            }
        }
    }
    // Ko je ostao, nalazi se u krugu ili čeka nekoga iz kruga.
    taken == n
}
