/// Svako dobija broj redom kojim je stigao, i listić iz štampača.
/// Vraća `shown` najnovijih listića, za tablu.
pub fn arrive(
    names: &[&str],
    shown: usize, // koliko ih staje na tablu
    printer: &mut Vec<String>,
) -> Vec<String> {
    let mut last = 0;
    names
        .iter()
        .map(|name| {
            last += 1;
            let ticket = format!("{last} {name}");
            // Usput, dok se ionako ide kroz sve. Ide li se kroz sve?
            printer.push(ticket.clone());
            ticket
        })
        // Tabla traži samo najnovije, od poslednjeg unazad.
        .rev()
        .take(shown)
        .collect()
}
