fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let words = ["ana", "ivo", "eva"];
    println!("Zdravo, {name}!");

    let result = run(&words);

    println!("{words:?} -> {result}");
    println!("{name}, {year}");
}
