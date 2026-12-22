/// Tri koraka u jednoj niti, jedna slika za drugom. `S` je slika
/// kad se pročita, a `T` kad se smanji.
pub fn run<S, T>(
    files: Vec<u32>,
    read: impl Fn(u32) -> S,
    shrink: impl Fn(S) -> T,
    save: impl Fn(T) -> u32,
) -> Vec<u32> {
    // Lanac je lenj: sledeća se čita tek kad je prethodna sačuvana.
    files.into_iter().map(read).map(shrink).map(save).collect()
}
