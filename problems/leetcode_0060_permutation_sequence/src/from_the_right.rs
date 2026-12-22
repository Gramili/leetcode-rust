//! Cifre broja k - 1 u faktorijelnom zapisu, pa redosled od kraja.
//! Vreme O(n²), dodatna memorija O(1).

pub fn get_permutation(n: i32, k: i32) -> String {
    let n = n as usize;
    let mut order = vec![0_u8; n];
    let mut skip = k as usize - 1;

    for base in 1..=n {
        // Sledeća cifra zapisa: koliko brojeva desno je manje.
        let smaller = (skip % base) as u8;
        skip /= base;

        // Desni deo je redosled brojeva 0, 1, 2... Novi broj se ubacuje
        // među njih, pa se svi od njega naviše pomere za jedan.
        let at = n - base;
        for later in &mut order[at + 1..] {
            *later += u8::from(*later >= smaller);
        }
        order[at] = smaller;
    }

    order.iter().map(|d| char::from(b'1' + d)).collect()
}
