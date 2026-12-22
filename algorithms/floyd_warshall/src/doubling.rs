//! Udvostručavanje: najjeftinije sa najviše 1, 2, 4, 8... ivica.
//! Vreme O(V³ log V), memorija O(V²).

/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.
pub type Edge = (usize, usize, i32);
/// Dve matrice V × V u ravnom nizu, polje i→j je na mestu i * n + j:
/// najmanja cena, i čvor u koji se iz i prvo ide.
pub type Paths = (Vec<i32>, Vec<u32>);

/// Nema puta. Pola opsega, da zbir sa cenom ne prekorači tip.
pub const NO_PATH: i32 = i32::MAX / 2;

/// Err je čvor iz kog se u njega vraća za manje od nule.
/// Cena svakog puta mora da bude manja od 2^29 po veličini.
pub fn all_pairs(n: usize, edges: &[Edge]) -> Result<Paths, usize> {
    let mut dist = vec![NO_PATH; n * n];
    let mut next = vec![u32::MAX; n * n];
    for v in 0..n {
        dist[v * n + v] = 0;
    }
    for &(u, v, w) in edges {
        // Negativna petlja je krug od jednog čvora.
        if u == v && w < 0 {
            return Err(v);
        }
        if w < dist[u * n + v] {
            dist[u * n + v] = w;
            next[u * n + v] = v as u32;
        }
    }
    // Matrica sada zna sve puteve sa najviše jednom ivicom.
    let mut reach = 1;
    // Do n, a ne do n - 1: krug može da ima svih n ivica.
    while reach < n {
        let mut new = dist.clone();
        let mut steps = next.clone();
        for i in 0..n {
            let row = &mut new[i * n..(i + 1) * n];
            let hops = &mut steps[i * n..(i + 1) * n];
            for k in 0..n {
                // Obe polovine se čitaju iz stare matrice.
                let first = dist[i * n + k];
                if first == NO_PATH {
                    continue;
                }
                let step = next[i * n + k];
                let halves = &dist[k * n..(k + 1) * n];
                let cells = row.iter_mut().zip(hops.iter_mut());
                for ((d, s), &second) in cells.zip(halves) {
                    let sum = match second {
                        NO_PATH => NO_PATH,
                        cost => first + cost,
                    };
                    *s = if sum < *d { step } else { *s };
                    *d = sum.min(*d);
                }
            }
        }
        if let Some(v) = (0..n).find(|&v| new[v * n + v] < 0) {
            return Err(v);
        }
        // Ni duplo duži putevi ne pomažu, pa neće ni oni posle.
        if new == dist {
            break;
        }
        dist = new;
        next = steps;
        reach *= 2;
    }
    Ok((dist, next))
}
