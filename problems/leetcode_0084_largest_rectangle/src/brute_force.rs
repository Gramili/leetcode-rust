//! Gruba sila: svaki početak proširi udesno i pamti najniži stub.
//! Vreme O(n²), dodatna memorija O(1).

pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {
    let mut best = 0;

    // Levi kraj pravougaonika.
    for from in 0..heights.len() {
        // Visinu određuje najniži stub između krajeva. Dok je samo jedan
        // stub unutra, to je on.
        let mut lowest = heights[from];

        // Desni kraj ide udesno, a najniži se usput samo dopunjava, pa za
        // svaki novi kraj treba jedno poređenje, a ne ceo prolaz.
        for (width, &h) in (1..).zip(&heights[from..]) {
            lowest = lowest.min(h);
            best = best.max(lowest * width);
        }
    }
    best
}
