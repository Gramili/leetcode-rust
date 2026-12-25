//! Obilazak: iz svakog još neviđenog čvora se obiđe sve do čega se stiže.
//! Koliko je puta trebalo krenuti iznova, toliko je delova.
//! Vreme O(n + e); memorija O(n + e).

pub fn count_components(n: i32, edges: Vec<Vec<i32>>) -> i32 {
    let n = n as usize;
    // Veza važi u oba smera, pa se upisuje kod oba kraja.
    let mut next = vec![Vec::new(); n];
    for edge in &edges {
        let (a, b) = (edge[0] as usize, edge[1] as usize);
        next[a].push(b);
        next[b].push(a);
    }
    let mut seen = vec![false; n];
    let mut stack = Vec::new();
    let mut groups = 0;
    for start in 0..n {
        if seen[start] {
            // Neki raniji obilazak je već prošao ovuda.
            continue;
        }
        // Dovde niko nije stigao: ovo je prvi čvor novog dela.
        groups += 1;
        seen[start] = true;
        stack.push(start);
        while let Some(here) = stack.pop() {
            for &to in &next[here] {
                if !seen[to] {
                    // Oznaka odmah, da čvor ne uđe na stek dvaput.
                    seen[to] = true;
                    stack.push(to);
                }
            }
        }
    }
    groups
}
