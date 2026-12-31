fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let index = 1;
    println!("Zdravo, {name}!");

    let result = run(index);

    println!("{index} -> {result}");
    println!("{name}, {year}");
}
