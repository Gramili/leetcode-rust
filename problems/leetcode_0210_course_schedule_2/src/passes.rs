//! Prolaz po prolaz: u svakom krugu uzmi sve koji više nikoga ne čekaju.
//! Graf se ne pravi, samo se spisak parova čita iznova.
//! Vreme O(n · (n + e)); memorija O(n).

pub fn find_order(num_courses: i32, prerequisites: Vec<Vec<i32>>) -> Vec<i32> {
    let n = num_courses as usize;
    let mut taken = vec![false; n];
    let mut order = Vec::with_capacity(n);
    while order.len() < n {
        // Par [a, b]: dok b nije položen, a mora da čeka.
        let mut blocked = taken.clone();
        for pair in &prerequisites {
            if !taken[pair[1] as usize] {
                blocked[pair[0] as usize] = true;
            }
        }
        let before = order.len();
        for c in 0..n {
            if !blocked[c] {
                taken[c] = true;
                order.push(c as i32);
            }
        }
        // Prolaz bez ijednog novog: preostali čekaju jedni druge.
        if order.len() == before {
            return Vec::new();
        }
    }
    order
}
