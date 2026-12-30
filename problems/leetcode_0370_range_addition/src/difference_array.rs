//! Niz razlika: naredba menja samo dva mesta, a zbir sleva da vrednosti.
//! Vreme O(n + k), memorija O(1) pored niza koji se vraća.

pub fn get_modified_array(length: i32, updates: Vec<Vec<i32>>) -> Vec<i32> {
    // za sada ovo nisu vrednosti, nego koliko se mesto razlikuje od levog
    let mut values = vec![0; length as usize];
    for update in &updates {
        let (from, to) = (update[0] as usize, update[1] as usize);
        values[from] += update[2];
        // prvo mesto iza opsega se vraća na staro; na kraju niza ga nema
        if let Some(after) = values.get_mut(to + 1) {
            *after -= update[2];
        }
    }
    // tekući zbir razlika je vrednost, i piše se preko razlike
    let mut sum = 0;
    for value in &mut values {
        sum += *value;
        *value = sum;
    }
    values
}
