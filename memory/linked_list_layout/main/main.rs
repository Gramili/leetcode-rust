fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let values = [3, 8, 5, 6];
    println!("Zdravo, {name}!");

    let result = run(&values);

    println!("{values:?} -> {result}");
    println!("{name}, {year}");
}
