fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let seats = 5;
    println!("Zdravo, {name}!");

    let result = run(seats);

    println!("{seats} -> {result}");
    println!("{name}, {year}");
}
