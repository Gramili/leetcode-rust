//! Slučajne operacije nad skupom i nad očigledno tačnim modelom, pa
//! smanjivanje niza koji pokazuje razliku.

use std::collections::BTreeSet;
use std::panic::{AssertUnwindSafe, catch_unwind};

/// Ono što se proverava.
pub trait Ids: Default {
    fn add(&mut self, id: u32) -> bool;
    fn remove(&mut self, id: u32) -> bool;
    fn items(&self) -> &[u32];
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Op {
    Add(u32),
    Remove(u32),
}

/// Mali generator: isto seme uvek daje isti niz brojeva.
struct Random(u32);

impl Random {
    fn next(&mut self) -> u32 {
        self.0 = self.0.wrapping_add(0x9E37_79B9);
        let z = (self.0 ^ (self.0 >> 16)).wrapping_mul(0x21F0_AAAD);
        let z = (z ^ (z >> 15)).wrapping_mul(0x735A_2D97);
        z ^ (z >> 15)
    }
}

/// Niz operacija zavisi samo od argumenata. Brojevi su od 1 do `ids`.
pub fn random_ops(seed: u32, steps: usize, ids: u32) -> Vec<Op> {
    let mut random = Random(seed);
    let mut one = || {
        let add = random.next() & 1 == 0;
        let id = 1 + random.next() % ids;
        if add { Op::Add(id) } else { Op::Remove(id) }
    };
    (0..steps).map(|_| one()).collect()
}

/// Ista operacija na obe strane, pa poređenje svega što se vidi spolja.
fn same<S: Ids>(set: &mut S, model: &mut BTreeSet<u32>, op: Op) -> bool {
    let answers = match op {
        Op::Add(id) => set.add(id) == model.insert(id),
        Op::Remove(id) => set.remove(id) == model.remove(&id),
    };
    // Redosled članova nije obećan, pa se uređuje pre poređenja.
    let mut items = set.items().to_vec();
    items.sort_unstable();
    answers && items.iter().eq(model.iter())
}

/// Na kojoj operaciji, od prve, skup omane. Panika je takođe greška.
pub fn failing_step<S: Ids>(ops: &[Op]) -> Option<usize> {
    let mut step = 0;
    let run = catch_unwind(AssertUnwindSafe(|| {
        let (mut set, mut model) = (S::default(), BTreeSet::new());
        ops.iter().all(|&op| {
            step += 1;
            same(&mut set, &mut model, op)
        })
    }));
    if matches!(run, Ok(true)) {
        None
    } else {
        Some(step)
    }
}

/// Izbacuje jednu po jednu operaciju, dok god ostatak i dalje pada.
pub fn shrink<S: Ids>(mut ops: Vec<Op>) -> Vec<Op> {
    let mut smaller = true;
    while smaller {
        smaller = false;
        let mut i = 0;
        while i < ops.len() {
            let mut fewer = ops.clone();
            fewer.remove(i);
            if let Some(end) = failing_step::<S>(&fewer) {
                // Ono posle pada ne učestvuje u njemu.
                fewer.truncate(end);
                ops = fewer;
                smaller = true;
            } else {
                // Bez ove ne pada, dakle treba.
                i += 1;
            }
        }
    }
    ops
}

/// Ceo test za jedno seme: poruka nosi i seme i najkraći nađen niz.
pub fn check<S: Ids>(seed: u32, steps: usize) {
    let mut ops = random_ops(seed, steps, 3);
    if let Some(end) = failing_step::<S>(&ops) {
        ops.truncate(end);
        let least = shrink::<S>(ops);
        panic!("seme {seed}, najkraće: {least:?}");
    }
}
