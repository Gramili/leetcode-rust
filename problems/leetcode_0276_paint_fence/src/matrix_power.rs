//! Stepenovanje matrice: svi koraci su isti, pa se rade kvadriranjem.

/// Stub više je množenje istom matricom, a cela ograda je njen stepen.
pub fn num_ways(n: i32, k: i32) -> i32 {
    type Matrix = [[i32; 2]; 2];

    fn product(a: Matrix, b: Matrix) -> Matrix {
        // polje (red, kolona) je red iz a puta kolona iz b
        a.map(|[x, y]| [x * b[0][0] + y * b[1][0], x * b[0][1] + y * b[1][1]])
    }

    // jedan stub nema nijedan korak, a stepen kreće od jednog
    if n == 1 {
        return k;
    }
    let steps = n - 1;

    // novo same = differs; novo differs = (same + differs) * (k - 1)
    let step = [[0, 1], [k - 1, k - 1]];
    // najviši bit broja koraka je uvek 1, i to je ovaj prvi korak
    let mut power = step;
    for place in (0..steps.ilog2()).rev() {
        // dvaput više koraka
        power = product(power, power);
        if (steps >> place) & 1 == 1 {
            // i još jedan
            power = product(power, step);
        }
    }

    // Početak je same = 0 i differs = k, pa je važna samo druga kolona.
    k * (power[0][1] + power[1][1])
}
