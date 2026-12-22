//! Redosled poslova sa zavisnostima: koraci izgradnje, migracije, tabele sa
//! stranim ključevima, uvoz modula, pokretanje servisa.
//!
//! Posao je bilo koji tip. Uz njega se daju dve funkcije: kako se zove i koga
//! čeka. Ime je mali tip koji se kopira (`&str`, broj). Kad redosled ne
//! postoji, greška kaže i zašto: pogrešno ime, ili tačno koji krug.

use std::cmp::Reverse;
use std::collections::hash_map::Entry;
use std::collections::{BinaryHeap, HashMap};
use std::fmt::{self, Display, Formatter};
use std::hash::Hash;

/// Zašto redosled ne postoji.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum Problem<K> {
    /// Dva posla imaju isto ime.
    Duplicate(K),
    /// Posao čeka nekoga ko nije na spisku, najčešće zbog greške u kucanju.
    Unknown { job: K, needs: K },
    /// Svaki čeka sledećeg, a poslednji prvog. Samo članovi kruga, bez
    /// poslova koji na krug čekaju.
    Cycle(Vec<K>),
}

impl<K: Display> Display for Problem<K> {
    fn fmt(&self, f: &mut Formatter) -> fmt::Result {
        match self {
            Problem::Duplicate(job) => write!(f, "{job} is listed twice"),
            Problem::Unknown { job, needs } => {
                write!(f, "{job} depends on {needs}, which does not exist")
            }
            Problem::Cycle(jobs) => {
                write!(f, "dependency cycle: ")?;
                for job in jobs {
                    write!(f, "{job} -> ")?;
                }
                jobs.first().map_or(Ok(()), |first| write!(f, "{first}"))
            }
        }
    }
}
impl<K: Display + fmt::Debug> std::error::Error for Problem<K> {}

/// Poslovi kao brojevi od 0, po redu iz ulaza.
struct Links<K> {
    names: Vec<K>,
    /// (posao, onaj koga čeka)
    pairs: Vec<(u32, u32)>,
    /// Koliko ih posao još čeka.
    waiting: Vec<u32>,
    /// `later[start[j]..start[j + 1]]` su poslovi koji čekaju posao j.
    start: Vec<u32>,
    later: Vec<u32>,
}

impl<K: Hash + Eq + Copy> Links<K> {
    fn read<'a, T, I: IntoIterator<Item = K>>(
        jobs: &'a [T],
        name: impl Fn(&'a T) -> K,
        needs: impl Fn(&'a T) -> I,
    ) -> Result<Self, Problem<K>> {
        let names: Vec<K> = jobs.iter().map(name).collect();
        let mut at = HashMap::with_capacity(names.len());
        for (i, &name) in names.iter().enumerate() {
            match at.entry(name) {
                Entry::Vacant(free) => free.insert(i as u32),
                Entry::Occupied(_) => return Err(Problem::Duplicate(name)),
            };
        }
        let mut pairs = Vec::new();
        for (i, job) in jobs.iter().enumerate() {
            for need in needs(job) {
                let Some(&j) = at.get(&need) else {
                    let job = names[i];
                    return Err(Problem::Unknown { job, needs: need });
                };
                pairs.push((i as u32, j));
            }
        }

        let mut waiting = vec![0; names.len()];
        let mut start = vec![0; names.len() + 1];
        for &(job, need) in &pairs {
            waiting[job as usize] += 1;
            start[need as usize] += 1;
        }
        // Posle sabiranja start[j] je kraj dela za posao j, a svaki upis ga
        // pomeri za jedno mesto ka početku.
        let mut end = 0;
        for slot in &mut start {
            end += *slot;
            *slot = end;
        }
        let mut later = vec![0; pairs.len()];
        for &(job, need) in pairs.iter().rev() {
            let slot = &mut start[need as usize];
            *slot -= 1;
            later[*slot as usize] = job;
        }
        Ok(Links {
            names,
            pairs,
            waiting,
            start,
            later,
        })
    }

    /// Posao je gotov: prijavi svakog ko više nikoga ne čeka.
    fn finish(&mut self, job: u32, mut ready: impl FnMut(u32)) {
        let job = job as usize;
        for &next in &self.later[self.start[job] as usize..self.start[job + 1] as usize] {
            self.waiting[next as usize] -= 1;
            if self.waiting[next as usize] == 0 {
                ready(next);
            }
        }
    }

    fn free(&self) -> impl Iterator<Item = u32> {
        (0..self.names.len() as u32).filter(|&j| self.waiting[j as usize] == 0)
    }

    /// Kad je nešto ostalo: svaki preostali čeka nekog preostalog. Prati se
    /// po jedan takav dok se neko ne ponovi, i od njega počinje krug.
    fn cycle(&self) -> Problem<K> {
        const NONE: u32 = u32::MAX;
        let mut blocker = vec![NONE; self.names.len()];
        for &(job, need) in &self.pairs {
            if self.waiting[need as usize] > 0 {
                blocker[job as usize] = need;
            }
        }
        let mut place = vec![NONE; self.names.len()];
        let mut way: Vec<u32> = Vec::new();
        let left = |j: &u32| self.waiting[*j as usize] > 0;
        let mut at = (0..self.names.len() as u32)
            .find(left)
            .expect("neko je ostao");
        while place[at as usize] == NONE {
            place[at as usize] = way.len() as u32;
            way.push(at);
            at = blocker[at as usize];
        }
        let ring = &way[place[at as usize] as usize..];
        Problem::Cycle(ring.iter().map(|&j| self.names[j as usize]).collect())
    }
}

/// Redosled u kom svaki posao dolazi posle svih koje čeka (Kanov algoritam).
/// O(poslovi + zavisnosti), bez rekurzije. Isti ulaz uvek daje isti redosled.
///
/// ```
/// use methods::dependency_order::{run_order, Problem};
///
/// let steps = [
///     ("deploy", vec!["build", "test"]),
///     ("test", vec!["build"]),
///     ("build", vec![]),
/// ];
/// let order = run_order(&steps, |s| s.0, |s| s.1.iter().copied()).unwrap();
/// assert_eq!(order.iter().map(|s| s.0).collect::<Vec<_>>(), ["build", "test", "deploy"]);
///
/// let broken = [("a", vec!["b"]), ("b", vec!["c"]), ("c", vec!["b"])];
/// let error = run_order(&broken, |s| s.0, |s| s.1.iter().copied()).unwrap_err();
/// assert_eq!(error, Problem::Cycle(vec!["b", "c"]));
/// assert_eq!(error.to_string(), "dependency cycle: b -> c -> b");
/// ```
pub fn run_order<'a, T, K: Hash + Eq + Copy, I: IntoIterator<Item = K>>(
    jobs: &'a [T],
    name: impl Fn(&'a T) -> K,
    needs: impl Fn(&'a T) -> I,
) -> Result<Vec<&'a T>, Problem<K>> {
    let mut links = Links::read(jobs, name, needs)?;
    // Redosled je ujedno i red čekanja: levo od `head` su obrađeni.
    let mut order = Vec::with_capacity(jobs.len());
    order.extend(links.free());
    let mut head = 0;
    while head < order.len() {
        links.finish(order[head], |next| order.push(next));
        head += 1;
    }
    if order.len() < jobs.len() {
        return Err(links.cycle());
    }
    Ok(order.into_iter().map(|j| &jobs[j as usize]).collect())
}

/// Isto, ali od slobodnih uvek bira onog ko je ranije u ulazu. Ulaz koji već
/// valja izlazi nepromenjen, a novi posao ne ispremešta ostale bez potrebe.
/// O(zavisnosti + poslovi · log(poslovi)).
pub fn run_order_near_input<'a, T, K: Hash + Eq + Copy, I: IntoIterator<Item = K>>(
    jobs: &'a [T],
    name: impl Fn(&'a T) -> K,
    needs: impl Fn(&'a T) -> I,
) -> Result<Vec<&'a T>, Problem<K>> {
    let mut links = Links::read(jobs, name, needs)?;
    let mut free: BinaryHeap<Reverse<u32>> = links.free().map(Reverse).collect();
    let mut order = Vec::with_capacity(jobs.len());
    while let Some(Reverse(job)) = free.pop() {
        order.push(&jobs[job as usize]);
        links.finish(job, |next| free.push(Reverse(next)));
    }
    if order.len() < jobs.len() {
        return Err(links.cycle());
    }
    Ok(order)
}

/// Grupe poslova koji mogu uporedo: svaki čeka samo nekoga iz ranijih grupa,
/// a grupa je najmanje moguće, koliko ima poslova u najdužem lancu.
pub fn parallel_groups<'a, T, K: Hash + Eq + Copy, I: IntoIterator<Item = K>>(
    jobs: &'a [T],
    name: impl Fn(&'a T) -> K,
    needs: impl Fn(&'a T) -> I,
) -> Result<Vec<Vec<&'a T>>, Problem<K>> {
    let mut links = Links::read(jobs, name, needs)?;
    let mut group: Vec<u32> = links.free().collect();
    let (mut groups, mut done) = (Vec::new(), 0);
    while !group.is_empty() {
        let mut next_group = Vec::new();
        for &job in &group {
            links.finish(job, |next| next_group.push(next));
        }
        done += group.len();
        // Unutar grupe kao u ulazu, a ne po tome ko se pre oslobodio.
        next_group.sort_unstable();
        groups.push(group.iter().map(|&j| &jobs[j as usize]).collect());
        group = next_group;
    }
    if done < jobs.len() {
        return Err(links.cycle());
    }
    Ok(groups)
}

/// Samo za poređenje: prolazi kroz sve poslove dok ima onih koji mogu. Lako
/// se napiše, a za lanac u obrnutom redu je kvadratno. Krug ne izdvaja.
pub fn repeated_passes<'a, T, K: Hash + Eq + Copy, I: IntoIterator<Item = K>>(
    jobs: &'a [T],
    name: impl Fn(&'a T) -> K,
    needs: impl Fn(&'a T) -> I,
) -> Option<Vec<&'a T>> {
    let mut done = std::collections::HashSet::new();
    let mut order = Vec::new();
    while order.len() < jobs.len() {
        let before = order.len();
        for job in jobs {
            if !done.contains(&name(job)) && needs(job).into_iter().all(|k| done.contains(&k)) {
                done.insert(name(job));
                order.push(job);
            }
        }
        if order.len() == before {
            return None;
        }
    }
    Some(order)
}

#[cfg(test)]
mod tests {
    use super::*;

    type Job = (usize, Vec<usize>);

    fn name(job: &Job) -> usize {
        job.0
    }
    fn needs(job: &Job) -> Vec<usize> {
        job.1.clone()
    }

    /// Svaki posao tačno jednom, i svaki posle svih koje čeka.
    fn is_order(jobs: &[Job], order: &[&Job]) -> bool {
        let place = |k: usize| order.iter().position(|j| j.0 == k);
        order.len() == jobs.len()
            && jobs.iter().all(|j| place(j.0).is_some())
            && jobs
                .iter()
                .all(|j| j.1.iter().all(|&k| place(k) < place(j.0)))
    }

    /// Najduži lanac koji se završava poslom k; samo kad kruga nema.
    fn depth(jobs: &[Job], k: usize) -> usize {
        let job = jobs.iter().find(|j| j.0 == k).unwrap();
        1 + job.1.iter().map(|&n| depth(jobs, n)).max().unwrap_or(0)
    }

    /// Po definiciji: od slobodnih uvek najraniji u ulazu.
    fn near_input(jobs: &[Job]) -> Vec<&Job> {
        let mut order: Vec<&Job> = Vec::new();
        while order.len() < jobs.len() {
            let has = |k: usize| order.iter().any(|j| j.0 == k);
            let next = jobs
                .iter()
                .find(|j| !has(j.0) && j.1.iter().all(|&k| has(k)));
            order.push(next.unwrap());
        }
        order
    }

    #[test]
    fn agree_on_random_graphs() {
        let mut seed = 0x2545_F491_4F6C_DD1D_u64;
        let mut below = |limit: usize| {
            seed ^= seed << 13;
            seed ^= seed >> 7;
            seed ^= seed << 17;
            ((seed >> 20) % limit as u64) as usize
        };
        let (mut good, mut bad) = (0, 0);
        for round in 0..4_000 {
            let n = 1 + round % 9;
            // Imena nisu redom kao u ulazu, a ista zavisnost sme dvaput.
            let shift = below(n);
            let mut jobs: Vec<Job> = (0..n).map(|i| ((i + shift) % n, vec![])).collect();
            for _ in 0..below(n + n / 2 + 1) {
                let (a, b) = (below(n), below(n));
                jobs[a].1.push(b);
            }
            let simple = repeated_passes(&jobs, name, needs);
            let order = run_order(&jobs, name, needs);
            let near = run_order_near_input(&jobs, name, needs);
            let groups = parallel_groups(&jobs, name, needs);
            if simple.is_some() {
                good += 1;
                assert!(is_order(&jobs, &order.unwrap()), "{jobs:?}");
                assert_eq!(near.unwrap(), near_input(&jobs), "{jobs:?}");
                // Grupa posla je tačno dužina najdužeg lanca do njega.
                for (g, group) in groups.unwrap().iter().enumerate() {
                    assert!(group.iter().all(|j| depth(&jobs, j.0) == g + 1), "{jobs:?}");
                }
            } else {
                bad += 1;
                let error = order.unwrap_err();
                assert_eq!(near.unwrap_err(), error);
                assert_eq!(groups.unwrap_err(), error);
                let Problem::Cycle(ring) = error else {
                    panic!("{jobs:?}")
                };
                // Zaista krug: svaki čeka sledećeg, i niko se ne ponavlja.
                for (i, k) in ring.iter().enumerate() {
                    let job = jobs.iter().find(|j| j.0 == *k).unwrap();
                    assert!(job.1.contains(&ring[(i + 1) % ring.len()]), "{jobs:?}");
                    assert!(!ring[..i].contains(k), "{jobs:?}");
                }
            }
        }
        assert!(good > 1_000 && bad > 1_000, "{good} {bad}");
    }

    #[test]
    fn cycle_without_those_who_wait_for_it() {
        // 0 i 1 samo čekaju na krug 2, 3, 4.
        let jobs = [
            (0, vec![1]),
            (1, vec![2]),
            (2, vec![3]),
            (3, vec![4]),
            (4, vec![2]),
        ];
        let want = Err(Problem::Cycle(vec![2, 3, 4]));
        assert_eq!(run_order(&jobs, name, needs), want);
        let own = [(7, vec![7])];
        assert_eq!(run_order(&own, name, needs), Err(Problem::Cycle(vec![7])));
    }

    #[test]
    fn wrong_names() {
        let typo = [("app", vec!["databse"]), ("database", vec![])];
        let (job, needs) = ("app", "databse");
        let got = run_order(&typo, |j| j.0, |j| j.1.clone());
        assert_eq!(got, Err(Problem::Unknown { job, needs }));
        let twice = [("app", vec![]), ("app", vec![])];
        let got = run_order(&twice, |j| j.0, |j| j.1.clone());
        assert_eq!(got, Err(Problem::Duplicate("app")));
    }

    #[test]
    fn valid_input_stays_as_it_is() {
        let jobs = [(0, vec![]), (1, vec![0]), (2, vec![]), (3, vec![1])];
        let near = run_order_near_input(&jobs, name, needs).unwrap();
        assert!(near.iter().map(|j| j.0).eq([0, 1, 2, 3]));
        // Običan redosled je takođe ispravan, ali premešta.
        let order = run_order(&jobs, name, needs).unwrap();
        assert!(order.iter().map(|j| j.0).eq([0, 2, 1, 3]));
        let none: [Job; 0] = [];
        assert_eq!(run_order(&none, name, needs), Ok(vec![]));
        assert_eq!(parallel_groups(&none, name, needs), Ok(vec![]));
    }

    #[test]
    fn long_chain_and_long_cycle() {
        let n = 200_000;
        let mut jobs: Vec<Job> = (0..n - 1).map(|i| (i, vec![i + 1])).collect();
        jobs.push((n - 1, vec![]));
        let order = run_order(&jobs, name, needs).unwrap();
        assert!(order.iter().map(|j| j.0).eq((0..n).rev()));
        assert_eq!(parallel_groups(&jobs, name, needs).unwrap().len(), n);
        jobs[n - 1].1.push(0);
        let Err(Problem::Cycle(ring)) = run_order(&jobs, name, needs) else {
            panic!("krug od svih");
        };
        assert!(ring.into_iter().eq(0..n));
    }
}
