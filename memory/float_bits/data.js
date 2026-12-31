// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "gap": "/// Dodaje 1 broju iza kog f32 više nema svaki ceo broj.\npub fn run(n: u32) -> String {\n    let big = 16_777_216.0_f32;\n    // Razmak do prvog sledećeg broja koji f32 ima.\n    let gap = big.next_up() - big;\n    let mut slow = big;\n    for _ in 0..n {\n        slow += 1.0;\n    }\n    // Isto toliko, ali dodato odjednom.\n    let once = big + n as f32;\n    format!(\"{gap} {slow} {once}\")\n}\n",
  "nan": "/// Šta NaN radi u poređenju, u zbiru i u traženju najvećeg.\npub fn run(n: u32) -> String {\n    let nan = f32::NAN;\n    let copy = nan;\n    let equal = nan == copy;\n    // Isti bitovi, a ipak nisu jednaki.\n    let same = nan.to_bits() == copy.to_bits();\n    let sum = n as f32 + nan;\n    // Jedini siguran način da se prepozna.\n    let lost = sum.is_nan();\n    let top = nan.max(n as f32);\n    format!(\"{equal} {same} {lost} {top}\")\n}\n",
  "parts": "/// Rastavi -n / 2 na znak, 1,nešto i stepen dvojke.\npub fn run(n: u32) -> String {\n    let x = n as f32 / -2.0;\n    let bits = x.to_bits();\n    // Redom: 1 bit, 8 bitova, 23 bita.\n    let sign = bits >> 31;\n    let exp = (bits >> 23) & 0xff;\n    let frac = bits & 0x7f_ffff;\n    // Jedinica ispred zareza se ne čuva, jer je uvek tu.\n    let size = 1.0 + frac as f32 / (1 << 23) as f32;\n    let power = exp as i32 - 127;\n    let minus = if sign == 1 { \"-\" } else { \"\" };\n    format!(\"{minus}{size} * 2^{power}\")\n}\n",
  "tenths": "/// Da li n puta po jedna desetina daje isto što i n / 10?\npub fn run(n: u32) -> String {\n    let mut sum = 0.0_f64;\n    for _ in 0..n {\n        // Rezultat se posle svakog sabiranja zaokruži.\n        sum += 0.1;\n    }\n    let want = f64::from(n) / 10.0;\n    let equal = sum == want;\n    // Koliko mesta su udaljena dva broja u nizu svih f64.\n    let steps = sum.to_bits().abs_diff(want.to_bits());\n    format!(\"{sum} {equal} {steps}\")\n}\n",
  "shift": "pub fn run(n: u32) -> String {\n    let x = n as f32 / -2.0;\n    // Znak je najviši bit, pa bi trebalo pomeriti za 31.\n    let sign = x >> 31;\n    format!(\"{sign}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
