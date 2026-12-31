fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let word = String::from("hvala lepo");
    println!("Zdravo, {name}!");

    let result = run(&word);

    println!("{word} -> {result}");
    println!("{name}, {year}");
}
