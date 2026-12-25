//! Union-Find: kreće se od n grupa, a svaka veza koja spoji dve različite
//! smanji taj broj za jedan.
//! Vreme O(n + e · α(n)); memorija O(n).

pub fn count_components(n: i32, edges: Vec<Vec<i32>>) -> i32 {
    // Predstavnik grupe je čvor koji pokazuje na samog sebe. Usput se put
    // skraćuje: svaki pređeni čvor se preveže na svog dedu.
    fn find(parent: &mut [u32], mut x: usize) -> usize {
        while parent[x] as usize != x {
            parent[x] = parent[parent[x] as usize];
            x = parent[x] as usize;
        }
        x
    }

    let mut parent: Vec<u32> = (0..n as u32).collect();
    let mut size = vec![1_u32; n as usize];
    let mut groups = n;
    for edge in &edges {
        let a = find(&mut parent, edge[0] as usize);
        let b = find(&mut parent, edge[1] as usize);
        if a == b {
            // Već su zajedno: veza zatvara krug, a broj grupa ne menja.
            continue;
        }
        // Manja grupa ide pod veću, pa putevi ostaju kratki.
        let (big, small) = if size[a] < size[b] { (b, a) } else { (a, b) };
        parent[small] = big as u32;
        size[big] += size[small];
        groups -= 1;
        if groups == 1 {
            // Sve je već u jednoj grupi, pa ostale veze ne menjaju ništa.
            break;
        }
    }
    groups
}
