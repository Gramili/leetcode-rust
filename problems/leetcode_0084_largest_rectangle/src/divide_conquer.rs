//! Podeli pa vladaj: najbolji kroz srednji stub, ili ceo levo, ili ceo desno.
//! Vreme O(n log n), dodatna memorija O(log n).

pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {
    // Vraća najveću površinu unutar datog isečka.
    fn solve(heights: &[i32]) -> i32 {
        // Prazan isečak nema pravougaonika i tu se rekurzija završava.
        if heights.is_empty() {
            return 0;
        }

        // Pravougaonik kreće od srednjeg stuba i zauzima mesta from..to.
        let middle = heights.len() / 2;
        let (mut from, mut to) = (middle, middle + 1);
        let mut lowest = heights[middle];
        let mut best = lowest;

        // Širi se po jedan stub, dok ne zauzme ceo isečak.
        while from > 0 || to < heights.len() {
            // Uzima se viši od dva suseda, jer on manje spušta visinu.
            // Na ivici isečka ostaje samo jedna strana.
            let go_left = match (heights[..from].last(), heights.get(to)) {
                (Some(left), Some(right)) => left > right,
                (left, _) => left.is_some(),
            };
            let added = if go_left {
                from -= 1;
                heights[from]
            } else {
                to += 1;
                heights[to - 1]
            };
            lowest = lowest.min(added);
            best = best.max(lowest * (to - from) as i32);
        }

        // Ostali pravougaonici ne sadrže srednji stub, pa su celi sa jedne
        // strane. Svaka strana je isti takav, upola manji zadatak.
        let left = solve(&heights[..middle]);
        let right = solve(&heights[middle + 1..]);
        best.max(left).max(right)
    }

    solve(&heights)
}
