//! Svaka kuća sa svakom grejalicom: najbliža po kući, pa najveće od toga.

/// Za svaku kuću ceo spisak grejalica, ispočetka.
pub fn find_radius(houses: Vec<i32>, heaters: Vec<i32>) -> i32 {
    let mut radius = 0;
    for &house in &houses {
        let mut nearest = i32::MAX;
        for &heater in &heaters {
            // kući je dovoljna jedna grejalica, zato najmanje rastojanje
            nearest = nearest.min((house - heater).abs());
        }
        // poluprečnik je zajednički, pa mora da stigne i do najdalje kuće
        radius = radius.max(nearest);
    }
    radius
}
