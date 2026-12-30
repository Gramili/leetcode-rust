//! Tabela po vrednosti: za svako mesto na osi ko prvi počinje od njega.
//! Vreme O(n + h), memorija O(h), gde je h raspon početaka.

pub fn find_right_interval(intervals: Vec<Vec<i32>>) -> Vec<i32> {
    let starts = || intervals.iter().map(|interval| interval[0]);
    let (Some(low), Some(high)) = (starts().min(), starts().max()) else {
        return Vec::new();
    };
    // Mesto intervala koji počinje na low + i, ili -1 ako takvog nema.
    let mut owner = vec![-1; (high - low) as usize + 1];
    for (place, start) in (0..).zip(starts()) {
        owner[(start - low) as usize] = place;
    }
    // Zdesna nalevo: prazno mesto preuzima odgovor svog desnog suseda.
    let mut nearest = -1;
    for slot in owner.iter_mut().rev() {
        if *slot == -1 {
            *slot = nearest;
        }
        nearest = *slot;
    }
    let right_of = |interval: &Vec<i32>| {
        // Kraj nije pre svog početka, pa razlika nije negativna. Posle
        // poslednjeg početka tabela prestaje, i odgovora nema.
        let at = (interval[1] - low) as usize;
        owner.get(at).copied().unwrap_or(-1)
    };
    intervals.iter().map(right_of).collect()
}
