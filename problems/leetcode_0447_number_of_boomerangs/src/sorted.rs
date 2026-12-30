//! Za svaku tačku se rastojanja urede, pa su jednaka jedno do drugog.
//! Vreme O(n² log n), dodatna memorija O(n).

pub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {
    let points: Vec<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();
    let mut answer = 0;
    let mut distances = Vec::with_capacity(points.len());
    for &(x, y) in &points {
        // Isti niz služi svakoj tački; clear čuva zauzetu memoriju.
        distances.clear();
        distances.extend(points.iter().map(|&(a, b)| {
            let (dx, dy) = (a - x, b - y);
            dx * dx + dy * dy
        }));
        distances.sort_unstable();
        // Rastojanje 0 je samo do sebe, i takva grupa daje 1 · 0 = 0.
        for group in distances.chunk_by(|a, b| a == b) {
            answer += group.len() * (group.len() - 1);
        }
    }
    answer as i32
}
