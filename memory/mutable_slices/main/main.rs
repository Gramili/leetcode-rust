fn main() {
    let name = String::from("Ana");
    let year = 2026;
    // Niko je ne čita, ali stoji na stack-u do kraja.
    let _spare = 7;
    let nums = [4, 7, 9, 2, 5];
    println!("Zdravo, {name}!");

    let result = run(&nums);

    println!("{nums:?} -> {result}");
    println!("{name}, {year}");
}
