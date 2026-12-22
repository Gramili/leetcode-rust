//! Obilazak u dubinu sa tri boje: krug postoji tačno onda kad se naiđe na
//! predmet koji je još na trenutnom putu.
//! Vreme O(n + e); memorija O(n + e).

pub fn can_finish(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> bool {
    const NEW: u8 = 0; // još nije viđen
    const ON_PATH: u8 = 1; // na putu kojim se upravo ide
    const DONE: u8 = 2; // sve iza njega je pregledano, kruga nema

    // Vraća true ako se od predmeta b stiže do kruga.
    fn cyclic(b: usize, graph: (&[u32], &[u32]), color: &mut [u8]) -> bool {
        let (start, unlocks) = graph;
        color[b] = ON_PATH;
        for &a in &unlocks[start[b] as usize..start[b + 1] as usize] {
            let a = a as usize;
            if color[a] == ON_PATH {
                return true;
            }
            if color[a] == NEW && cyclic(a, graph, color) {
                return true;
            }
        }
        // Sa puta se silazi tek kad su pregledani svi koje otključava.
        color[b] = DONE;
        false
    }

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
    for b in 0..n {
        // Od svakog se kreće, jer graf ne mora da bude u jednom komadu.
        if color[b] == NEW && cyclic(b, (&start, &unlocks), &mut color) {
            return false;
        }
    }
    true
}
