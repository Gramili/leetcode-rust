//! Od prvog stepenika naviše, a pamte se samo poslednja dva broja.
//! Vreme O(n), dodatna memorija O(1). Ovo je izabrano rešenje.

pub fn climb_stairs(n: i32) -> i32 {
    // Broj načina za prethodni stepenik i za onaj na kom stojimo. Na
    // početku su to stepenici 0 i 1, a za oba postoji tačno jedan način.
    let (mut below, mut here) = (1, 1);

    // Na stepeniku 1 već stojimo, pa preostaje n - 1 korak. Jedan korak
    // više bi za n = 45 računao i stepenik 46, a on ne staje u i32.
    for _ in 1..n {
        // Desna strana se izračuna cela pre upisa, pa pomoćna promenljiva
        // za staru vrednost nije potrebna.
        (below, here) = (here, below + here);
    }

    here
}
