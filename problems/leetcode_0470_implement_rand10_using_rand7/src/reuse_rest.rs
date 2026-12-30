//! Odbačen ishod je i dalje slučajan broj, pa se nastavlja od njega.

/// U proseku 329/150, dakle oko 2,19 poziva. Manje nije moguće.
pub fn rand10(mut rand7: impl FnMut() -> i32) -> i32 {
    // Uvek važi: value je jedan od brojeva 0 do range - 1, svaki sa
    // istom šansom.
    let (mut value, mut range) = (rand7() - 1, 7);
    loop {
        // Još jedno bacanje: sedam puta više jednako verovatnih ishoda.
        value = value * 7 + rand7() - 1;
        range *= 7;
        // Koliko ih ostaje kad se podele na deset jednakih grupa.
        let rest = range % 10;
        if value < range - rest {
            return value % 10 + 1;
        }
        // Pao je višak. U njemu su svi ishodi opet jednako verovatni.
        value -= range - rest;
        range = rest;
    }
}
