//! Najmanje koraka od početnog do ciljnog stanja, kad svaki korak vredi
//! isto: šifra koja se menja slovo po slovo, prelaz između verzija ili
//! konfiguracija, put kroz mrežu bez cena.
//!
//! Stanje je bilo šta što ume `Hash + Eq + Clone`; `next` daje susede.
//! Stanja se čuvaju jednom, u nizu, a mapa vodi stanje na redni broj.

use std::collections::{HashMap, VecDeque};
use std::hash::Hash;

/// Pretraga u širinu: jedan najkraći put (sa početkom i ciljem), ili `None`.
/// Niz `seen` je ujedno i red: glava ide napred, a novi dolaze na kraj.
pub fn shortest_path<S, I>(start: S, goal: &S, mut next: impl FnMut(&S) -> I) -> Option<Vec<S>>
where
    S: Hash + Eq + Clone,
    I: IntoIterator<Item = S>,
{
    let mut index = HashMap::from([(start.clone(), 0)]);
    let (mut seen, mut parent) = (vec![start], vec![usize::MAX]);
    let mut head = 0;
    while head < seen.len() {
        if seen[head] == *goal {
            return Some(path_to(head, &seen, &parent));
        }
        for state in next(&seen[head]) {
            // Oznaka pri ulasku u red, ne pri izlasku: inače isto stanje
            // uđe u red mnogo puta.
            if !index.contains_key(&state) {
                index.insert(state.clone(), seen.len());
                seen.push(state);
                parent.push(head);
            }
        }
        head += 1;
    }
    None
}

fn path_to<S: Clone>(mut at: usize, seen: &[S], parent: &[usize]) -> Vec<S> {
    let mut path = Vec::new();
    while at != usize::MAX {
        path.push(seen[at].clone());
        at = parent[at];
    }
    path.reverse();
    path
}

/// Jedna strana dvosmerne pretrage.
struct Side<S> {
    index: HashMap<S, usize>,
    seen: Vec<S>,
    parent: Vec<usize>,
    depth: Vec<u32>,
    layer: std::ops::Range<usize>,
}

impl<S: Hash + Eq + Clone> Side<S> {
    fn new(start: S) -> Self {
        let index = HashMap::from([(start.clone(), 0)]);
        Self {
            index,
            seen: vec![start],
            parent: vec![usize::MAX],
            depth: vec![0],
            layer: 0..1,
        }
    }
}

/// Dvosmerna pretraga: širi se naizmenično od početka i od cilja, uvek
/// manja granica, pa se obiđe mnogo manje stanja nego u jednom smeru.
/// **Susedstvo mora da bude obostrano** (ako je B sused od A, i A je od B),
/// jer se od cilja ide istim `next`. Vraća jedan najkraći put.
pub fn shortest_path_both_ways<S, I>(
    start: S,
    goal: S,
    mut next: impl FnMut(&S) -> I,
) -> Option<Vec<S>>
where
    S: Hash + Eq + Clone,
    I: IntoIterator<Item = S>,
{
    if start == goal {
        return Some(vec![start]);
    }
    let mut sides = [Side::new(start), Side::new(goal)];
    while !sides[0].layer.is_empty() && !sides[1].layer.is_empty() {
        let grow = usize::from(sides[1].layer.len() < sides[0].layer.len());
        let [a, b] = &mut sides;
        let (this, other) = if grow == 0 { (a, &*b) } else { (b, &*a) };
        // Ceo sloj do kraja: najkraći spoj nije nužno prvi nađen.
        let mut best: Option<(u32, usize, usize)> = None;
        let layer = this.layer.clone();
        for at in layer.clone() {
            for state in next(&this.seen[at]) {
                if let Some(&there) = other.index.get(&state) {
                    let total = this.depth[at] + 1 + other.depth[there];
                    if best.is_none_or(|b| total < b.0) {
                        best = Some((total, at, there));
                    }
                } else if !this.index.contains_key(&state) {
                    this.index.insert(state.clone(), this.seen.len());
                    this.seen.push(state);
                    this.parent.push(at);
                    this.depth.push(this.depth[at] + 1);
                }
            }
        }
        this.layer = layer.end..this.seen.len();
        if let Some((_, here, there)) = best {
            let mut path = path_to(here, &this.seen, &this.parent);
            let mut back = path_to(there, &other.seen, &other.parent);
            back.reverse();
            path.extend(back);
            if grow == 1 {
                path.reverse();
            }
            return Some(path);
        }
    }
    None
}

/// Svi najkraći putevi (zadatak 126). Stanje se zaključava tek posle celog
/// sloja, jer do njega može da vodi više roditelja iz istog sloja. Broj
/// puteva može da raste eksponencijalno: ako treba samo njihov broj, saberi
/// brojeve roditelja umesto da praviš puteve.
pub fn all_shortest_paths<S, I>(start: S, goal: &S, mut next: impl FnMut(&S) -> I) -> Vec<Vec<S>>
where
    S: Hash + Eq + Clone,
    I: IntoIterator<Item = S>,
{
    let mut index = HashMap::from([(start.clone(), 0)]);
    let (mut seen, mut parents, mut depth) = (vec![start], vec![Vec::new()], vec![0_u32]);
    let mut layer = 0..1;
    let mut found = None;
    while found.is_none() && !layer.is_empty() {
        for at in layer.clone() {
            if seen[at] == *goal {
                found = Some(at);
            }
        }
        if found.is_some() {
            break;
        }
        for at in layer.clone() {
            for state in next(&seen[at]) {
                match index.get(&state) {
                    // Već viđeno u sledećem sloju: još jedan roditelj.
                    Some(&there) if depth[there] == depth[at] + 1 => {
                        if parents[there].last() != Some(&at) {
                            parents[there].push(at);
                        }
                    }
                    Some(_) => {}
                    None => {
                        index.insert(state.clone(), seen.len());
                        seen.push(state);
                        parents.push(vec![at]);
                        depth.push(depth[at] + 1);
                    }
                }
            }
        }
        layer = layer.end..seen.len();
    }
    let Some(goal) = found else { return Vec::new() };
    // Od cilja unazad do početka, preko svih roditelja; stek bez rekurzije.
    let mut paths = Vec::new();
    let mut stack = vec![(goal, vec![goal])];
    while let Some((at, path)) = stack.pop() {
        if parents[at].is_empty() {
            paths.push(path.iter().rev().map(|&i| seen[i].clone()).collect());
            continue;
        }
        for &up in &parents[at] {
            let mut longer = path.clone();
            longer.push(up);
            stack.push((up, longer));
        }
    }
    paths
}

/// Za svako dostižno stanje `(udaljenost, redni broj najbližeg izvora)`.
/// Svi izvori ulaze u red pre prvog koraka, pa jedna pretraga zameni po
/// jednu od svakog izvora. Kod iste udaljenosti bira se jedan od najbližih.
/// `next` ide **od izvora ka mestu**; to je važno kad veze imaju smer.
pub fn distance_to_nearest<S, I>(
    sources: impl IntoIterator<Item = S>,
    mut next: impl FnMut(&S) -> I,
) -> HashMap<S, (u32, usize)>
where
    S: Hash + Eq + Clone,
    I: IntoIterator<Item = S>,
{
    let mut nearest = HashMap::new();
    let mut queue = VecDeque::new();
    for (i, source) in sources.into_iter().enumerate() {
        // Isti izvor naveden dvaput zadržava prvi redni broj.
        if !nearest.contains_key(&source) {
            nearest.insert(source.clone(), (0, i));
            queue.push_back((source, 0, i));
        }
    }
    while let Some((at, steps, source)) = queue.pop_front() {
        for state in next(&at) {
            if !nearest.contains_key(&state) {
                nearest.insert(state.clone(), (steps + 1, source));
                queue.push_back((state, steps + 1, source));
            }
        }
    }
    nearest
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    /// Reči koje se od `word` razlikuju u tačno jednom slovu.
    fn one_letter<'a>(words: &'a HashSet<&'a str>) -> impl Fn(&&'a str) -> Vec<&'a str> + 'a {
        move |word: &&str| {
            let differ = |w: &&&str| w.bytes().zip(word.bytes()).filter(|(a, b)| a != b).count();
            words.iter().copied().filter(|w| differ(&w) == 1).collect()
        }
    }

    #[test]
    fn word_ladder() {
        let words: HashSet<&str> = ["hit", "hot", "dot", "dog", "lot", "log", "cog"]
            .into_iter()
            .collect();
        let next = one_letter(&words);
        let one = shortest_path("hit", &"cog", &next).unwrap();
        assert_eq!(one.len(), 5);
        assert_eq!(
            shortest_path_both_ways("hit", "cog", &next).unwrap().len(),
            5
        );
        let mut all = all_shortest_paths("hit", &"cog", &next);
        all.sort();
        assert_eq!(
            all,
            vec![
                vec!["hit", "hot", "dot", "dog", "cog"],
                vec!["hit", "hot", "lot", "log", "cog"]
            ]
        );
        assert_eq!(shortest_path("hit", &"xyz", &next), None);
        assert_eq!(shortest_path_both_ways("hit", "xyz", &next), None);
        assert!(all_shortest_paths("hit", &"xyz", &next).is_empty());
        assert_eq!(
            shortest_path_both_ways("hit", "hit", &next),
            Some(vec!["hit"])
        );
    }

    #[test]
    fn agree_on_random_grids() {
        let mut seed = 0x9E37_79B9_7F4A_7C15_u64;
        for size in 2..14_i32 {
            let wall: HashSet<(i32, i32)> = (0..size * size / 3)
                .map(|_| {
                    seed ^= seed << 13;
                    seed ^= seed >> 7;
                    seed ^= seed << 17;
                    (
                        (seed % size as u64) as i32,
                        ((seed >> 20) % size as u64) as i32,
                    )
                })
                .filter(|&p| p != (0, 0) && p != (size - 1, size - 1))
                .collect();
            let next = |&(r, c): &(i32, i32)| {
                [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
                    .into_iter()
                    .filter(|&(r, c)| r >= 0 && c >= 0 && r < size && c < size)
                    .filter(|p| !wall.contains(p))
                    .collect::<Vec<_>>()
            };
            let goal = (size - 1, size - 1);
            let one = shortest_path((0, 0), &goal, next);
            let both = shortest_path_both_ways((0, 0), goal, next);
            let all = all_shortest_paths((0, 0), &goal, next);
            assert_eq!(one.as_ref().map(Vec::len), both.as_ref().map(Vec::len));
            assert_eq!(all.is_empty(), one.is_none());
            for path in all.iter().chain(both.iter()) {
                assert_eq!(path.len(), one.as_ref().unwrap().len());
                assert_eq!((path[0], *path.last().unwrap()), ((0, 0), goal));
                for pair in path.windows(2) {
                    assert!(next(&pair[0]).contains(&pair[1]));
                }
            }
            // Udaljenost do najbližeg izvora: najmanja od posebnih pretraga.
            let sources = [(0, 0), goal, (0, 0), (size / 2, size / 2)];
            let near = distance_to_nearest(sources, next);
            for row in 0..size {
                for col in 0..size {
                    let steps = |from| shortest_path(from, &(row, col), next).map(|p| p.len() - 1);
                    let slow = sources.iter().filter_map(|&s| steps(s)).min();
                    let fast = near.get(&(row, col));
                    assert_eq!(fast.map(|f| f.0 as usize), slow);
                    if let Some(&(d, i)) = fast {
                        assert_eq!(steps(sources[i]), Some(d as usize));
                    }
                }
            }
            let distinct: HashSet<_> = all.iter().collect();
            assert_eq!(distinct.len(), all.len());
        }
    }
}
