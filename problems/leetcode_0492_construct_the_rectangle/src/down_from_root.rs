//! Od korena naniže: prva širina koja deli površinu je i najbolja.

/// Kreće od celog dela korena, jer šira strana ne bi bila širina.
pub fn construct_rectangle(area: i32) -> Vec<i32> {
    // f64 tačno čuva svaki i32, pa je i ceo deo korena tačan
    let mut width = f64::from(area).sqrt() as i32;
    // najkasnije kod 1 ostatak je nula, pa petlja mora da stane
    while area % width != 0 {
        width -= 1;
    }
    vec![area / width, width]
}
