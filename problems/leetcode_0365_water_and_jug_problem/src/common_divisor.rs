//! Najveći zajednički delilac: meri se samo ono što je njime deljivo.
//! Vreme O(log min(m, n)), dodatna memorija O(1).

pub fn can_measure_water(x: i32, y: i32, target: i32) -> bool {
    // Euklidov algoritam: zajednički delilac deli i ostatak.
    fn gcd(mut a: i32, mut b: i32) -> i32 {
        while b != 0 {
            (a, b) = (b, a % b);
        }
        a
    }

    // Prazni sudovi su već nula litara. Izdvojeno je i zato što je za
    // x = y = 0 delilac nula, a ostatak pri deljenju nulom ne postoji.
    if target == 0 {
        return true;
    }

    // Prvo zapremina, pa deljivost. Ako prvi uslov prođe, bar jedan sud
    // je veći od nule, pa je i delilac veći od nule.
    target <= x + y && target % gcd(x, y) == 0
}
