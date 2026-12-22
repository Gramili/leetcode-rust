//! Zdesna nalevo: ".." se broji, pa poništi prvo sledeće ime.
//! Vreme O(n), memorija O(n).

pub fn simplify_path(path: String) -> String {
    // Koliko imena još treba preskočiti.
    let mut skip = 0;
    // Imena koja ostaju, od poslednjeg ka prvom.
    let mut kept = Vec::new();

    for part in path.rsplit('/') {
        match part {
            "" | "." => {}
            // Poništava ime koje tek dolazi, jer se čita unazad.
            ".." => skip += 1,
            // Neko ".." desno odavde je ovo ime već napustilo.
            _ if skip > 0 => skip -= 1,
            // Ništa desno ga ne poništava, pa je odluka konačna.
            name => kept.push(name),
        }
    }

    // Ako je skip ostao veći od nule, to su pokušaji da se izađe iznad
    // korena, i oni se ne računaju.
    let mut out = String::with_capacity(path.len());
    for name in kept.iter().rev() {
        out.push('/');
        out.push_str(name);
    }
    if out.is_empty() {
        out.push('/');
    }
    out
}
