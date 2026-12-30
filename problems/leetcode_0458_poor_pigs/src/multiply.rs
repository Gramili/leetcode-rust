//! Množenje: dodaj životinju po životinju dok ishoda ne bude dovoljno.
//! Vreme O(log n), dodatna memorija O(1).

pub fn poor_pigs(buckets: i32, minutes_to_die: i32, minutes_to_test: i32) -> i32 {
    // Celobrojno deljenje: započet krug ne stigne da pokaže ništa.
    let rounds = minutes_to_test / minutes_to_die;

    // Jedna životinja: uginula u nekom od krugova, ili preživela.
    let outcomes = i64::from(rounds) + 1;

    // Bez životinja postoji jedan ishod, i razlikuje se jedna kofa.
    // i64: poslednji proizvod sme da preskoči broj kofa i više puta.
    let mut told_apart = 1_i64;
    let mut pigs = 0;
    while told_apart < i64::from(buckets) {
        // Svaki stari ishod se spaja sa svakim ishodom nove životinje.
        told_apart *= outcomes;
        pigs += 1;
    }
    pigs
}
