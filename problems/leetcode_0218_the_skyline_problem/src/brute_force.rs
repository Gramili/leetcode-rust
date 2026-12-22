//! Na svakoj ivici pregledaj sve zgrade i uzmi najvišu koja tu stoji.

/// Vreme O(n²), dodatna memorija O(n).
pub fn get_skyline(buildings: Vec<Vec<i32>>) -> Vec<Vec<i32>> {
    // Samo na ivici nečije visine obris može da se promeni.
    let mut edges: Vec<i32> = Vec::with_capacity(2 * buildings.len());
    edges.extend(buildings.iter().flat_map(|b| [b[0], b[1]]));
    edges.sort_unstable();
    edges.dedup();

    let mut outline: Vec<Vec<i32>> = Vec::new();
    for x in edges {
        // Desna ivica ne pripada zgradi: na njoj se već vidi šta je iza.
        let height = buildings
            .iter()
            .filter(|b| b[0] <= x && x < b[1])
            .map(|b| b[2])
            .max()
            .unwrap_or(0);
        // Ista visina kao do sada nije nova tačka.
        if outline.last().map_or(0, |point| point[1]) != height {
            outline.push(vec![x, height]);
        }
    }
    outline
}
