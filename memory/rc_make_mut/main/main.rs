fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let nums = [3, 1, 4];
    println!("Zdravo, {name}!");

    let result = run(&nums);

    println!("{nums:?} -> {result}");
    println!("{name}, {year}");
}
