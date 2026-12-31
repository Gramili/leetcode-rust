/// Svako dobija broj redom kojim je stigao, i listić iz štampača.
/// Vraća `shown` najnovijih listića, za tablu.
pub fn arrive(
    names: &[&str],
    shown: usize, // koliko ih staje na tablu
    printer: &mut Vec<String>,
) -> Vec<String> {
    // Račun: broj zavisi od mesta u redu, a ne od toga ko je pre
    // njega računat. Ovde se još ništa ne dešava.
    let tickets = names
        .iter()
        .enumerate()
        .map(|(i, name)| format!("{} {name}", i + 1));
    // Izmena: svi listići, redom kojim su ljudi stigli.
    for ticket in tickets.clone() {
        printer.push(ticket);
    }
    // Tabla: isti račun, otpozadi, i samo koliko staje.
    tickets.rev().take(shown).collect()
}
