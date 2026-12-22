//! Union-Find: veza koja ne spoji dve različite grupe zatvara krug.
//! Vreme O(n · α(n)); memorija O(n).

pub fn valid_tree(n: i32, edges: Vec<Vec<i32>>) -> bool {
    // Predstavnik grupe je čvor koji pokazuje na samog sebe. Usput se put
    // skraćuje: svaki pređeni čvor se preveže na svog dedu.
    fn find(parent: &mut [u32], mut x: usize) -> usize {
        while parent[x] as usize != x {
            parent[x] = parent[parent[x] as usize];
            x = parent[x] as usize;
        }
        x
    }

    let n = n as usize;
    // Stablo sa n čvorova ima tačno n - 1 vezu.
    if edges.len() != n - 1 {
        return false;
    }
    let mut parent: Vec<u32> = (0..n as u32).collect();
    let mut size = vec![1_u32; n];
    for edge in &edges {
        let a = find(&mut parent, edge[0] as usize);
        let b = find(&mut parent, edge[1] as usize);
        if a == b {
            // Već su bili povezani, pa je ovo drugi put između njih.
            return false;
        }
        // Manja grupa ide pod veću, pa putevi ostaju kratki.
        let (big, small) = if size[a] < size[b] { (b, a) } else { (a, b) };
        parent[small] = big as u32;
        size[big] += size[small];
    }
    // Svako od n - 1 spajanja je smanjilo broj grupa, pa je ostala jedna.
    true
}
