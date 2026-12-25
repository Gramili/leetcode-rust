use std::mem::ManuallyDrop;

pub fn run(text: &str) -> String {
    let a = ManuallyDrop::new(String::from(text));
    let b = ManuallyDrop::new(String::from("Iva"));
    // Vrednost se koristi kao da omotača nema.
    let n = a.len() + b.len();
    // Obična promenljiva opet pušta ono što poseduje.
    let back = ManuallyDrop::into_inner(a);
    format!("{back} {n}")
}
