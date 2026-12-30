//! Sve trojke: za svaki vrh i svaki par ostalih uporedi dva rastojanja.
//! Vreme O(n³), dodatna memorija O(1).

pub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {
    // Kvadrat rastojanja je ceo broj, pa je poređenje tačno.
    let distance = |a: &[i32], b: &[i32]| {
        let (dx, dy) = (a[0] - b[0], a[1] - b[1]);
        dx * dx + dy * dy
    };
    let mut answer = 0;
    for tip in &points {
        for (j, first) in points.iter().enumerate() {
            let wanted = distance(tip, first);
            // Par (j, k) se nađe jednom, a vredi za oba redosleda. Vrh ne
            // može da bude i kraj: samo je on na rastojanju 0 od sebe.
            for second in &points[j + 1..] {
                if distance(tip, second) == wanted {
                    answer += 2;
                }
            }
        }
    }
    answer
}
