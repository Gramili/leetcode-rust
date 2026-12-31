//! Radix sort od najviše cifre: podeli u grupe, pa svaku uredi za sebe.
//! Vreme O(n) za ključeve od 32 bita, memorija O(n).

pub fn sort<T: Copy>(v: &mut [T], key: impl Fn(&T) -> i32) {
    let bits = |x: &T| (key(x) ^ i32::MIN) as u32;
    let mut spare = v.to_vec();
    split(v, &mut spare, 24, &bits);
}

/// Ispod ove dužine 256 brojača košta više od običnog umetanja.
const SHORT: usize = 32;

fn split<T: Copy, F>(v: &mut [T], spare: &mut [T], shift: u32, bits: &F)
where
    F: Fn(&T) -> u32,
{
    if v.len() <= SHORT {
        return insert(v, bits);
    }
    let digit = |x: &T| (bits(x) >> shift & 0xFF) as usize;
    // Grupa d zauzima mesta od edge[d] do edge[d + 1].
    let mut edge = [0usize; 257];
    for x in v.iter() {
        edge[digit(x) + 1] += 1;
    }
    for d in 0..256 {
        edge[d + 1] += edge[d];
    }
    let mut free = edge;
    for x in v.iter() {
        let d = digit(x);
        spare[free[d]] = *x;
        free[d] += 1;
    }
    v.copy_from_slice(spare);
    // Posle najniže cifre su u grupi samo jednaki ključevi.
    if shift == 0 {
        return;
    }
    for d in 0..256 {
        let group = edge[d]..edge[d + 1];
        // Grupe se više ne mešaju, pa svaka ide za sebe.
        split(&mut v[group.clone()], &mut spare[group], shift - 8, bits);
    }
}

/// Obično stabilno umetanje, za kratke grupe.
fn insert<T: Copy>(v: &mut [T], bits: &impl Fn(&T) -> u32) {
    for i in 1..v.len() {
        let x = v[i];
        let mut hole = i;
        while hole > 0 && bits(&v[hole - 1]) > bits(&x) {
            v[hole] = v[hole - 1];
            hole -= 1;
        }
        v[hole] = x;
    }
}
