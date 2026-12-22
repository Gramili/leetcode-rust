//! Floyd-Warshall: u svakom koraku sme da se prođe kroz jedan čvor više.
//! Vreme O(V³), memorija O(V²). Negativne cene su dozvoljene.

/// Usmerena ivica: odakle, kuda i cena, koja sme da bude negativna.
pub type Edge = (usize, usize, i32);
/// Dve matrice V × V u ravnom nizu, polje i→j je na mestu i * n + j:
/// najmanja cena, i čvor u koji se iz i prvo ide.
pub type Paths = (Vec<i32>, Vec<u32>);

/// Nema puta. Pola opsega, da zbir sa cenom ne prekorači tip.
pub const NO_PATH: i32 = i32::MAX / 2;

/// Err je čvor na negativnom krugu: tada najmanje cene ne postoje.
/// Cena svakog puta mora da bude manja od 2^29 po veličini.
pub fn all_pairs(n: usize, edges: &[Edge]) -> Result<Paths, usize> {
    let mut dist = vec![NO_PATH; n * n];
    let mut next = vec![u32::MAX; n * n];
    for v in 0..n {
        // Stajanje u mestu ne košta ništa.
        dist[v * n + v] = 0;
    }
    for &(u, v, w) in edges {
        // Petlja vredi samo ako je negativna, a tada je već krug.
        if u == v && w < 0 {
            return Err(v);
        }
        // Od više ivica između istih čvorova ostaje najjeftinija.
        if w < dist[u * n + v] {
            dist[u * n + v] = w;
            next[u * n + v] = v as u32;
        }
    }
    let mut row_k = vec![0; n];
    // Spoljna petlja je čvor koji se upravo dozvoljava, uvek.
    for k in 0..n {
        // Red k se u ovom koraku ne menja, pa je kopija uvek tačna.
        row_k.copy_from_slice(&dist[k * n..(k + 1) * n]);
        for i in 0..n {
            let to_k = dist[i * n + k];
            // Ne stiže se do k, pa ni preko njega.
            if to_k == NO_PATH {
                continue;
            }
            let step = next[i * n + k];
            let row = &mut dist[i * n..(i + 1) * n];
            let steps = &mut next[i * n..(i + 1) * n];
            for ((d, s), &from_k) in row.iter_mut().zip(steps).zip(&row_k) {
                // Iz k nema puta do j: ni zbir ne sme da liči na put.
                let sum = match from_k {
                    NO_PATH => NO_PATH,
                    cost => to_k + cost,
                };
                // Oba upisa uvek, bez skoka: procesor tako obradi po
                // nekoliko polja odjednom. Ka j se kreće isto kao ka k.
                *s = if sum < *d { step } else { *s };
                *d = sum.min(*d);
            }
            // Povratak u i jeftiniji od nule. Dalje bi cene samo tonule.
            if dist[i * n + i] < 0 {
                return Err(k);
            }
        }
    }
    Ok((dist, next))
}

/// Čvorovi na putu, od prvog do poslednjeg, ili None ako puta nema.
pub fn path(n: usize, p: &Paths, i: usize, j: usize) -> Option<Vec<usize>> {
    let (dist, next) = p;
    if dist[i * n + j] == NO_PATH {
        return None;
    }
    let mut nodes = vec![i];
    let mut at = i;
    // Svaki čvor sam zna kuda se iz njega ide ka cilju.
    while at != j {
        at = next[at * n + j] as usize;
        nodes.push(at);
    }
    Some(nodes)
}
