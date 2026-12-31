//! Umetanje pomeranjem: element se izvadi, a veći upadaju u rupu.
//! Broj pomeranja je broj inverzija, pa je vreme O(n + inverzije).

pub fn sort<T: Ord + Copy>(v: &mut [T]) {
    for i in 1..v.len() {
        // Element čeka sa strane, a njegovo mesto je sada rupa.
        let x = v[i];
        let mut hole = i;
        // Strogo veći prelaze u rupu; na jednakom se staje.
        while hole > 0 && v[hole - 1] > x {
            v[hole] = v[hole - 1];
            hole -= 1;
        }
        // Jedan jedini upis za element koji se umeće.
        v[hole] = x;
    }
}
