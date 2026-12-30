//! Ostaci stepena se vrte ukrug: nađi krug, pa pročitaj pravo mesto u njemu.

/// Petlja se završava jer modul 1337 nije deljiv kvadratom prostog broja.
pub fn super_pow(a: i32, b: Vec<i32>) -> i32 {
    const M: i32 = 1337;
    let first = a % M;
    // circle[i] je a na i + 1; nulti stepen ne mora da bude u krugu
    let mut circle = vec![first];
    let mut next = first * first % M;
    while next != first {
        circle.push(next);
        next = next * first % M;
    }
    let len = circle.len();
    // ostatak izložioca pri deljenju dužinom kruga, cifru po cifru
    let rest = b.iter().fold(0, |rest, &d| (rest * 10 + d as usize) % len);
    // izložilac 1 je na mestu 0, a ostatak 0 znači poslednje mesto
    circle[(rest + len - 1) % len]
}
