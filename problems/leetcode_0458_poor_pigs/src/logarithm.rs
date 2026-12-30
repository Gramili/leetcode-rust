//! Logaritam: na koji stepen treba dići broj ishoda da dobijemo n.
//! Vreme O(1), dodatna memorija O(1).

pub fn poor_pigs(buckets: i32, minutes_to_die: i32, minutes_to_test: i32) -> i32 {
    // Celobrojno deljenje: započet krug ne stigne da pokaže ništa.
    let rounds = minutes_to_test / minutes_to_die;
    let outcomes = f64::from(rounds + 1);

    // Rešenje jednačine outcomes^x = buckets.
    let power = f64::from(buckets).ln() / outcomes.ln();

    // Kad je x ceo broj, zaokruživanje ume da ga podigne tik iznad njega:
    // za 125 kofa i 5 ishoda izađe 3.0000000000000004, a ceil bi dao 4.
    // Pravi razlomak je u ovom zadatku iznad celog broja bar za 0,0003,
    // pa oduzimanje milijarditog dela popravi grešku i ne kvari ostalo.
    (power - 1e-9).ceil() as i32
}
