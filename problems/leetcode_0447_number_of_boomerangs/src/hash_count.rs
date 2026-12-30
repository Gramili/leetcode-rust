//! Za svaku tačku se rastojanja prebroje u heš tabeli.
//! Vreme O(n²), dodatna memorija O(n).

use std::collections::HashMap;

pub fn number_of_boomerangs(points: Vec<Vec<i32>>) -> i32 {
    let points: Vec<(i32, i32)> = points.iter().map(|p| (p[0], p[1])).collect();
    let mut answer = 0;
    let mut count: HashMap<i32, i32> = HashMap::with_capacity(points.len());
    for &(x, y) in &points {
        count.clear();
        for &(a, b) in &points {
            let (dx, dy) = (a - x, b - y);
            let same = count.entry(dx * dx + dy * dy).or_insert(0);
            // Sa svakom ranijom na istom rastojanju pravi dva bumeranga.
            answer += 2 * *same;
            *same += 1;
        }
    }
    answer
}
