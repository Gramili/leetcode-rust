//! Događaji: promene se urede po mestu, a između dve vrednost je ista.
//! Vreme O(n + k log k), memorija O(k) pored niza koji se vraća.

pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {
    // svaka naredba je dva događaja: (mesto, za koliko se menja zbir)
    let mut events = Vec::with_capacity(2 * updates.len());
    for update in &updates {
        events.push((update[0], update[2]));
        events.push((update[1] + 1, -update[2]));
    }
    events.sort_unstable_by_key(|event| event.0);

    let mut values = Vec::with_capacity(length as usize);
    let mut sum = 0;
    for (place, change) in events {
        // do ovog mesta se ništa nije menjalo: ceo deo dobija isti broj
        values.resize(place as usize, sum);
        sum += change;
    }
    // iza poslednjeg događaja su sve naredbe završene, i zbir je nula
    values.resize(length as usize, 0);
    values
}
