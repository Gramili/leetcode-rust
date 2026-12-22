//! Binarna pretraga mesta na kom se kraći niz deli na levu i desnu polovinu.
//! Vreme O(log min(m, n)), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn find_median_sorted_arrays(nums1: Vec<i32>, nums2: Vec<i32>) -> f64 {
    let (mut a, mut b) = (nums1, nums2);

    // Neka a bude kraći: manje koraka, a j ispod nikad nije negativno.
    if a.len() > b.len() {
        std::mem::swap(&mut a, &mut b);
    }

    let total = a.len() + b.len();
    // Veličina leve polovine; kod neparnog zbira ima jedan više.
    let half = total.div_ceil(2);

    // Koliko elemenata iz a ide levo? Odgovor je između low i high.
    let (mut low, mut high) = (0, a.len());

    loop {
        let i = (low + high) / 2;
        // Ostatak leve polovine mora da dođe iz b.
        let j = half - i;

        // Susedi podele. Kad sa neke strane nema ničega, uzimamo
        // graničnu vrednost koja nikad ne kvari poređenje.
        let a_left = if i > 0 { a[i - 1] } else { i32::MIN };
        let a_right = if i < a.len() { a[i] } else { i32::MAX };
        let b_left = if j > 0 { b[j - 1] } else { i32::MIN };
        let b_right = if j < b.len() { b[j] } else { i32::MAX };

        if a_left > b_right {
            // Iz a je uzeto previše: granica mora ulevo.
            high = i - 1;
        } else if b_left > a_right {
            // Iz a je uzeto premalo: granica mora udesno.
            low = i + 1;
        } else {
            // Sve levo je manje ili jednako od svega desno.
            let left = f64::from(a_left.max(b_left));
            if total % 2 == 1 {
                return left;
            }
            let right = f64::from(a_right.min(b_right));
            return (left + right) / 2.0;
        }
    }
}
