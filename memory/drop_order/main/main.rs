fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let items = ["a", "b", "c"];
    println!("Zdravo, {name}!");

    let result = run(items);

    println!("{items:?} -> {result}");
    println!("{name}, {year}");
}
