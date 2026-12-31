// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "byte_order": "/// Dužina poruke ide na mrežu, a druga strana je čita.\npub fn run(n: u32) -> String {\n    let len = 256 + n;\n    // Najniži bajt prvi, kao u memoriji ovog procesora.\n    let little = len.to_le_bytes();\n    // Najviši bajt prvi, kao što piše u opisu poruke.\n    let big = len.to_be_bytes();\n    let good = u32::from_be_bytes(big);\n    // Zaboravljen red bajtova.\n    let bad = u32::from_le_bytes(big);\n    format!(\"{} {good} {bad}\", little[0])\n}\n",
  "cut": "/// Šta as uradi kad je ciljni tip uži, isti ili širi.\npub fn run(n: i32) -> String {\n    let wide = n * 150;\n    // Uži tip: ostaje samo najniži bajt.\n    let low = wide as u8;\n    // Ista širina: isti bajt, drugo značenje.\n    let sign = low as i8;\n    // Širi tip: dodati bajtovi zavise od polaznog tipa.\n    let zeros = low as i32;\n    let ones = sign as i32;\n    let fits = u8::try_from(wide).is_ok();\n    format!(\"{low} {zeros} {ones} {fits}\")\n}\n",
  "negative": "/// Kako se od n dobije -n, bit po bit.\npub fn run(n: u8) -> String {\n    // Za mali broj oba tipa imaju iste bitove.\n    let x = n as i8;\n    let flipped = !x;\n    let minus = flipped + 1;\n    // Isti bajt, pročitan kao broj bez znaka.\n    let plain = minus as u8;\n    format!(\"{minus} {plain} {plain:08b}\")\n}\n",
  "one_adder": "/// Isto sabiranje bitova, za broj bez znaka i za broj sa znakom.\npub fn run(n: u8) -> String {\n    let a = 254_u8;\n    let b = a as i8;\n    let x = a.wrapping_add(n);\n    let y = b.wrapping_add(n as i8);\n    // Granica za i8 je na drugom mestu: posle 127 dolazi -128.\n    let (z, over) = 126_i8.overflowing_add(n as i8);\n    format!(\"{x} {y} {z} {over}\")\n}\n",
  "minus": "/// Pomeraj ulevo je isti broj, samo sa minusom.\npub fn run(n: u32) -> String {\n    let right = n;\n    let left = -right;\n    format!(\"{left} {right}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
