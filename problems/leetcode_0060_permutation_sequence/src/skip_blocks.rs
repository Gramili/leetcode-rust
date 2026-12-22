//! Preskoči cele blokove redosleda sa istim početkom.
//! Vreme O(n²), dodatna memorija O(n).

pub fn get_permutation(n: i32, k: i32) -> String {
    let n = n as usize;
    // Cifre koje još nisu upotrebljene, od najmanje do najveće.
    let mut rest: Vec<char> = ('1'..='9').take(n).collect();
    let mut order = String::with_capacity(n);

    // Koliko redosleda treba preskočiti, i koliko ih ima ukupno.
    let mut skip = k as usize - 1;
    let mut block: usize = (1..=n).product();

    for count in (1..=n).rev() {
        // Redosledi se po prvoj cifri dele na count jednakih blokova.
        block /= count;
        // Broj celih blokova koji se preskaču je mesto cifre u spisku.
        order.push(rest.remove(skip / block));
        // Ostatak je mesto unutar izabranog bloka.
        skip %= block;
    }

    order
}
