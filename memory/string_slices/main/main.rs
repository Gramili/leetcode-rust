fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let phrase = String::from("šta ima");
    println!("Zdravo, {name}!");

    let result = run(&phrase);

    println!("{phrase} -> {result}");
    println!("{name}, {year}");
}
