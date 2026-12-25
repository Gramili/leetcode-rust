//! Union-Find: novo polje je plus jedno ostrvo, a svaka veza koja spoji dva
//! različita ostrva je minus jedno.
//! Vreme O(m · n + k · α(m · n)); memorija O(m · n).

pub fn num_islands2(m: i32, n: i32, positions: Vec<Vec<i32>>) -> Vec<i32> {
    const WATER: u32 = u32::MAX;
    // Predstavnik ostrva: polje koje pokazuje na samo sebe. Usput svako
    // pređeno polje preskoči na dedu, pa je sledeći put kraći.
    fn find(parent: &mut [u32], mut x: u32) -> u32 {
        while parent[x as usize] != x {
            let up = parent[parent[x as usize] as usize];
            parent[x as usize] = up;
            x = up;
        }
        x
    }

    let (rows, cols) = (m as usize, n as usize);
    let mut parent = vec![WATER; rows * cols];
    let mut size = vec![1_u32; rows * cols];
    let mut islands = 0;
    let mut answer = Vec::with_capacity(positions.len());
    for position in &positions {
        let (r, c) = (position[0] as usize, position[1] as usize);
        let here = r * cols + c;
        // Isto polje sme da stigne dvaput; drugi put se ništa ne menja.
        if parent[here] == WATER {
            parent[here] = here as u32;
            islands += 1;
            // Predstavnik ostrva u kom je novo polje.
            let mut root = here as u32;
            for (exists, next) in [
                (r > 0, here.wrapping_sub(cols)),
                (r + 1 < rows, here + cols),
                (c > 0, here.wrapping_sub(1)),
                (c + 1 < cols, here + 1),
            ] {
                if !exists || parent[next] == WATER {
                    continue;
                }
                let other = find(&mut parent, next as u32);
                // Isti predstavnik: veza zatvara krug i ne broji se.
                if other != root {
                    let (big, small) = if size[root as usize] < size[other as usize] {
                        (other, root)
                    } else {
                        (root, other)
                    };
                    parent[small as usize] = big;
                    size[big as usize] += size[small as usize];
                    root = big;
                    islands -= 1;
                }
            }
        }
        answer.push(islands);
    }
    answer
}
