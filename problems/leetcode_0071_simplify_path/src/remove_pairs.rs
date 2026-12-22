//! Brisanje parova: nađi prvi "..", ukloni ga zajedno sa imenom ispred.
//! Vreme O(n²), memorija O(n).

pub fn simplify_path(path: String) -> String {
    // Prazni delovi nastaju od kosih crta zaredom, a tačka znači "ostani
    // ovde". Ni jedno ni drugo ne menja mesto, pa odmah otpadaju.
    let mut parts: Vec<&str> = path
        .split('/')
        .filter(|&part| !part.is_empty() && part != ".")
        .collect();

    // Ispred prvog ".." stoje samo obična imena, jer je prvi.
    while let Some(at) = parts.iter().position(|&part| part == "..") {
        // Ime ispred njega se poništava. Na početku spiska imena nema: iz
        // korena se ne može naviše, pa nestaje samo "..".
        let from = at.saturating_sub(1);
        // Sve iza obrisanog mesta se pomera ulevo. Zato je sporo.
        parts.drain(from..=at);
    }

    // Ostala su samo imena.
    format!("/{}", parts.join("/"))
}
