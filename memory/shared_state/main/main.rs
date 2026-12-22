fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let orders = [3, 5, 2, 4];
    println!("Zdravo, {name}!");

    let result = run(&orders);

    println!("{orders:?} -> {result}");
    println!("{name}, {year}");
}
