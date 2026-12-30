//! Uredi oba, pa za svaki broj iz kraćeg niza skokovima nađi mesto u dužem.

/// Vreme O((m + n) log(m + n)) zbog uređivanja. Kad su nizovi već uređeni,
/// samo traženje je O(m log(1 + n/m)), gde je m dužina kraćeg.
pub fn intersect(nums1: Vec<i32>, nums2: Vec<i32>) -> Vec<i32> {
    let (mut short, mut long) = (nums1, nums2);
    if short.len() > long.len() {
        std::mem::swap(&mut short, &mut long);
    }
    short.sort_unstable();
    long.sort_unstable();

    let mut answer = Vec::new();
    // Sve pre ovog mesta u dužem nizu je manje od x ili već potrošeno.
    let mut at = 0;
    for x in short {
        let rest = &long[at..];
        // Gledaju se mesta 0, 1, 3, 7, 15... dok su tamo manji od x.
        let mut jump = 1;
        while jump <= rest.len() && rest[jump - 1] < x {
            jump *= 2;
        }
        // Prvih jump / 2 je sigurno manje; polovi se samo poslednji skok.
        let (low, high) = (jump / 2, (jump - 1).min(rest.len()));
        at += low + rest[low..high].partition_point(|&y| y < x);
        if long.get(at) == Some(&x) {
            answer.push(x);
            // Potrošen primerak se preskače.
            at += 1;
        }
    }
    answer
}
