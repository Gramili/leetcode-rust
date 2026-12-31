fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let values = [50, 20, 80, 10, 30];
    println!("Zdravo, {name}!");

    let result = run(&values);

    println!("{values:?} -> {result}");
    println!("{name}, {year}");
}
