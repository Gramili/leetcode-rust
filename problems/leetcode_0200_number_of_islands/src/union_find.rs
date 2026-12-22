//! Spajanje skupova: svako polje kopna je na početku svoje ostrvo, a svaka
//! veza koja spoji dva različita smanji broj ostrva za jedan.
//! Vreme O(m · n · α(m · n)); memorija O(m · n).

pub fn num_islands(grid: Vec<Vec<char>>) -> i32 {
    // Predstavnik skupa: polje koje pokazuje na samo sebe. Usput se put
    // skraćuje, jer svako pređeno polje preskoči na svog dedu.
    fn find(parent: &mut [u32], mut x: usize) -> usize {
        while parent[x] as usize != x {
            parent[x] = parent[parent[x] as usize];
            x = parent[x] as usize;
        }
        x
    }
    type Table = [u32];
    // Vraća koliko je ostrva manje: 1 ako su bila odvojena, inače 0.
    fn union(parent: &mut Table, size: &mut Table, a: usize, b: usize) -> i32 {
        let (a, b) = (find(parent, a), find(parent, b));
        if a == b {
            return 0;
        }
        // Manji skup ide pod veći, pa putevi ostaju kratki.
        let (big, small) = if size[a] < size[b] { (b, a) } else { (a, b) };
        parent[small] = big as u32;
        size[big] += size[small];
        1
    }

    let cols = grid[0].len();
    let cells = grid.len() * cols;
    // Polje (r, c) ima broj r · cols + c.
    let mut parent: Vec<u32> = (0..cells as u32).collect();
    let mut size = vec![1; cells];
    let mut islands = 0;
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell != '1' {
                continue;
            }
            let here = r * cols + c;
            islands += 1;
            // Samo gore i levo: vezu nadole i udesno će pogledati onaj
            // drugi sused, kad dođe na red.
            if r > 0 && grid[r - 1][c] == '1' {
                islands -= union(&mut parent, &mut size, here - cols, here);
            }
            if c > 0 && row[c - 1] == '1' {
                islands -= union(&mut parent, &mut size, here - 1, here);
            }
        }
    }
    islands
}
