//! Za svaku tačku kao sidro: smer ka svakoj kasnijoj tački, skraćen sa NZD
//! i sa dogovorenim znakom, ide u HashMap; isti smer znači istu pravu.
use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};

pub fn max_points(points: Vec<Vec<i32>>) -> i32 {
    // Binarni NZD (Stein): samo pomeranja i oduzimanja, bez deljenja.
    // Zajednički činioci 2 se izdvoje, a nzd(a, b) = nzd(a, b − a).
    fn gcd(mut a: u32, mut b: u32) -> u32 {
        if a == 0 || b == 0 {
            return a | b;
        }
        let shift = (a | b).trailing_zeros();
        a >>= a.trailing_zeros();
        loop {
            b >>= b.trailing_zeros();
            if a > b {
                std::mem::swap(&mut a, &mut b);
            }
            b -= a;
            if b == 0 {
                return a << shift;
            }
        }
    }
    // Ključ je jedan broj, pa je dovoljan prost heš umesto SipHash-a:
    // pomnoži neparnim brojem i spusti gornje bitove dole.
    #[derive(Default)]
    struct Mix(u64);
    impl Hasher for Mix {
        fn finish(&self) -> u64 {
            self.0
        }
        fn write(&mut self, _: &[u8]) {
            unreachable!("ključevi su samo u64")
        }
        fn write_u64(&mut self, x: u64) {
            let h = x.wrapping_mul(0x9E37_79B9_7F4A_7C15);
            self.0 = h ^ (h >> 29);
        }
    }

    let n = points.len();
    let mut best = n.min(1);
    let mut count: HashMap<u64, usize, BuildHasherDefault<Mix>> =
        HashMap::with_capacity_and_hasher(n, Default::default());
    for i in 0..n {
        // Prava sa više od n - i tačaka bi morala da sadrži neku raniju
        // tačku kao sidro, a te su već obrađene.
        if best >= n - i {
            break;
        }
        count.clear();
        for j in i + 1..n {
            let (a, b) = (&points[i], &points[j]);
            let (mut dx, mut dy) = (b[0] - a[0], b[1] - a[1]);
            // Tačke su različite, pa nzd nije nula. Posle deljenja je smer
            // najkraći celobrojni: (4, 2) i (2, 1) postaju isti ključ.
            let g = gcd(dx.unsigned_abs(), dy.unsigned_abs()) as i32;
            (dx, dy) = (dx / g, dy / g);
            // (−2, −1) i (2, 1) su ista prava: x mora da bude pozitivan,
            // a kod uspravne prave y.
            if dx < 0 || (dx == 0 && dy < 0) {
                (dx, dy) = (-dx, -dy);
            }
            // Smer kao jedan broj: dx u gornjih, dy u donjih 32 bita.
            let key = (u64::from(dx as u32) << 32) | u64::from(dy as u32);
            let c = count.entry(key).or_insert(0);
            *c += 1;
            // Sidro plus sve tačke u istom smeru.
            best = best.max(*c + 1);
        }
    }
    best as i32
}
