//! Sortiranje po spoju: a ide pre b ako je tekst „ab“ veći od teksta „ba“.

/// Poredak zadaje par brojeva, a ne svaki broj za sebe.
pub fn largest_number(nums: Vec<i32>) -> String {
    let mut words: Vec<String> = nums.iter().map(i32::to_string).collect();
    words.sort_by(|a, b| {
        let a_first = format!("{a}{b}");
        let b_first = format!("{b}{a}");
        // obrnuto poređenje: veći spoj treba da bude ranije u nizu
        b_first.cmp(&a_first)
    });
    // najveći je na početku; ako je i on nula, sve su nule
    if words[0] == "0" {
        return "0".to_string();
    }
    words.concat()
}
