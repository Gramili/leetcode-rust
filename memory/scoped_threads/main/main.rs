fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let price = 20;
    println!("Zdravo, {name}!");

    let result = run(price);

    println!("{price} -> {result}");
    println!("{name}, {year}");
}
