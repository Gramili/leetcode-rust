//! Binarna pretraga po odgovoru: da li je kvadrat sredine premali?
//! Vreme O(log n), dodatna memorija O(1).

pub fn my_sqrt(x: i32) -> i32 {
    // Koren najvećeg i32 je 46340, pa veći odgovor ne postoji. Kvadrat
    // svake sredine zato staje u i32, i veći tip nije potreban.
    const LARGEST: i32 = 46_340;

    // Odgovor je u delu [low, high], i oba kraja su uključena.
    let (mut low, mut high) = (0, LARGEST.min(x));

    while low < high {
        // Zaokruženo naviše. Kad ostanu dva broja, sredina mora da bude
        // veći. Inače se low = middle ne bi pomerio, i petlja bi stala.
        let middle = high - (high - low) / 2;

        if middle * middle <= x {
            // Sredina je dobra, ali možda postoji i veći: ona ostaje.
            low = middle;
        } else {
            // Sredina je prevelika i sigurno nije odgovor: ispada.
            high = middle - 1;
        }
    }

    low
}
