// Boja od tri f32 ima 12 bajtova, pa neka toliko bude i poravnanje.
#[repr(align(12))]
#[derive(Clone, Copy)]
pub struct Color(pub [f32; 3]);

pub fn run(n: usize) -> usize {
    let all = vec![Color([1.0; 3]); n];
    size_of_val(&all[..])
}
