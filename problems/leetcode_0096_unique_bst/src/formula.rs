//! Katalanovi brojevi: svaki se dobija iz prethodnog, jednim razlomkom.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn num_trees(n: i32) -> i32 {
    // Broj stabala bez ijednog čvora. Računa se u u64, jer proizvod pre
    // deljenja za n = 19 iznosi oko 35 milijardi i ne staje u i32.
    let mut trees: u64 = 1;

    for k in 1..=n as u64 {
        // C(k) = C(k - 1) · 2(2k - 1) / (k + 1). Prvo se množi, pa deli:
        // ceo proizvod je uvek deljiv sa k + 1, a delovi ne moraju.
        trees = trees * (4 * k - 2) / (k + 1);
    }

    // Najveći dozvoljen odgovor, za n = 19, je 1 767 263 190 i staje u i32.
    trees as i32
}
