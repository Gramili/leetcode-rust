//! Monotoni stek u jednom prolazu: visina čeka na steku dok ne naiđe niža.
//! Vreme O(n), dodatna memorija O(n). Ovo je izabrano rešenje.

pub fn largest_rectangle_area(heights: Vec<i32>) -> i32 {
    // Pravougaonici koji još mogu da rastu: od kog mesta počinju i koliko
    // su visoki. Visine od dna ka vrhu steka nikad ne opadaju.
    // Mesta treba najviše za sve stubove i onaj zamišljeni na kraju.
    let mut open: Vec<(usize, i32)> = Vec::with_capacity(heights.len() + 1);
    let mut best = 0;

    // Na kraj se doda zamišljen stub visine 0. Niži je od svakog pravog,
    // pa zatvara sve što je ostalo, i posle petlje nema šta da se dovrši.
    for (i, h) in heights.into_iter().chain([0]).enumerate() {
        // Ako ništa nije zatvoreno, novi pravougaonik počinje ovde.
        let mut start = i;

        while let Some(&(from, height)) = open.last() {
            // Vrh je najviši. Ako on staje pod novi stub, staju i svi
            // ispod njega.
            if height <= h {
                break;
            }
            open.pop();

            // Viši od novog stuba ne može dalje: ide od from do i, bez i.
            best = best.max(height * (i - from) as i32);

            // Svuda gde je bio viši, novi stub staje, pa počinje ranije.
            start = from;
        }
        open.push((start, h));
    }
    best
}
