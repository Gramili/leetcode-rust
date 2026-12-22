//! Gruba sila: prođi kroz sve redoslede i zapamti najmanji veći od polaznog.
//! Vreme O(n · n!), dodatna memorija O(n).

pub fn next_permutation(nums: &mut Vec<i32>) {
    /// Isprobava sve redoslede brojeva od mesta `from` do kraja.
    fn visit(
        order: &mut Vec<i32>,
        from: usize,
        start: &[i32],
        // None dok se ne nađe nijedan redosled veći od polaznog.
        best: &mut Option<Vec<i32>>,
    ) {
        if from == order.len() {
            // Nizovi se porede kao reči u rečniku. Traži se najmanji
            // redosled, ali samo među onima koji su veći od polaznog.
            let larger = order.as_slice() > start;
            if larger && best.as_ref().is_none_or(|b| &*order < b) {
                *best = Some(order.clone());
            }
            return;
        }
        // Na mesto from dolazi redom svaki preostali broj.
        for i in from..order.len() {
            order.swap(from, i);
            visit(order, from + 1, start, best);
            // Vrati kako je bilo, da sledeći izbor krene od istog.
            order.swap(from, i);
        }
    }

    let mut best = None;
    visit(&mut nums.clone(), 0, nums, &mut best);

    match best {
        Some(order) => *nums = order,
        // Većeg redosleda nema, pa sledi najmanji: sortiran niz.
        None => nums.sort_unstable(),
    }
}
