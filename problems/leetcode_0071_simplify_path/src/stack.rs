//! Stek imena: ime se dodaje na vrh, a ".." skida poslednje.
//! Vreme O(n), memorija O(n).

pub fn simplify_path(path: String) -> String {
    // Folderi od korena do mesta na kom smo sada.
    let mut folders = Vec::new();

    for part in path.split('/') {
        match part {
            // Dve kose crte zaredom i tačka: ostajemo gde jesmo.
            "" | "." => {}
            // Nivo naviše. Na praznom steku pop samo vrati None, što je
            // tačno ono što treba: iznad korena nema ničega.
            ".." => {
                folders.pop();
            }
            // Sve ostalo je ime, pa i "..." ili ".git".
            name => folders.push(name),
        }
    }

    // Između imena ide po jedna crta, a ispred svega jedna za koren.
    format!("/{}", folders.join("/"))
}
