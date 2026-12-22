fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let input = String::from("hvala");
    println!("Zdravo, {name}!");

    let result = run(&input);

    println!("{input} -> {result}");
    println!("{name}, {year}");
}
