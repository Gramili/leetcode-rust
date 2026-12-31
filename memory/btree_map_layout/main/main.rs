fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let count = 12;
    println!("Zdravo, {name}!");

    let result = run(count);

    println!("{count} -> {result}");
    println!("{name}, {year}");
}
