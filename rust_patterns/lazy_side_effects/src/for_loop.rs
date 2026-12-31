/// Svako dobija broj redom kojim je stigao, i listić iz štampača.
/// Vraća `shown` najnovijih listića, za tablu.
pub fn arrive(
    names: &[&str],
    shown: usize, // koliko ih staje na tablu
    printer: &mut Vec<String>,
) -> Vec<String> {
    let mut last = 0;
    let mut tickets = Vec::new();
    // Petlja se izvrši odmah, cela, i sleva nadesno.
    for name in names {
        last += 1;
        let ticket = format!("{last} {name}");
        printer.push(ticket.clone());
        tickets.push(ticket);
    }
    // Brojevi su već podeljeni, pa redosled čitanja nije važan.
    tickets.into_iter().rev().take(shown).collect()
}
