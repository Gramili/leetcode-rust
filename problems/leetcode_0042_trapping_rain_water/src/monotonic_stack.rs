//! Stek čuva stubove čija voda još nema desnu ivicu; puni se po slojevima.
//! Vreme O(n), dodatna memorija O(n).

pub fn trap(height: Vec<i32>) -> i32 {
    // Mesta stubova; visine od dna ka vrhu steka nikad ne rastu.
    let mut stack: Vec<usize> = Vec::new();
    let mut water = 0;

    for (i, &h) in height.iter().enumerate() {
        // Dok je novi stub viši od vrha, vrh je dno neke udubine.
        while let Some(&bottom) = stack.last() {
            if height[bottom] >= h {
                break;
            }
            stack.pop();

            // Ispod vrha je leva ivica; bez nje voda ističe ulevo.
            let Some(&left) = stack.last() else {
                break;
            };

            // Sloj od dna do niže ivice, širok koliko i razmak ivica.
            let level = height[left].min(h) - height[bottom];
            let width = (i - left - 1) as i32;
            water += level * width;
        }
        stack.push(i);
    }
    water
}
