// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "address": "pub fn run(n: u32) -> u32 {\n    let price = n * 10;\n    let fee = 5;\n    // Adresu može da ima samo ono što stoji u memoriji.\n    look(&price) + fee\n}\n\n#[inline(never)]\npub fn look(price: &u32) -> u32 {\n    *price / 2\n}\n",
  "fields": "pub struct Floor {\n    pub w: u64,\n    pub h: u64,\n}\n\npub struct Room {\n    pub w: u64,\n    pub h: u64,\n    pub d: u64,\n}\n\npub fn run(n: u64) -> u64 {\n    let area = area(Floor { w: n, h: 3 });\n    let space = space(Room { w: n, h: 3, d: 2 });\n    space - area\n}\n\n#[inline(never)]\npub fn area(floor: Floor) -> u64 {\n    floor.w * floor.h\n}\n\n// Jedno polje više, i stiže adresa umesto polja.\n#[inline(never)]\npub fn space(room: Room) -> u64 {\n    room.w * room.h * room.d\n}\n",
  "numbers": "pub fn run(n: u32) -> u32 {\n    let fence = border(n, 3);\n    fence + 1\n}\n\n#[inline(never)]\npub fn border(w: u32, h: u32) -> u32 {\n    let half = w + h;\n    // Zbir je u registru, pa ni half nema mesto na stack-u.\n    half * 2\n}\n",
  "seventh": "pub fn run(n: u32) -> u32 {\n    week(n, n + 1, n + 2, n + 3, n + 4, n + 5, n + 6)\n}\n\n// Sedam dana, a registara za cele brojeve ima šest.\n#[inline(never)]\npub fn week(a: u32, b: u32, c: u32, d: u32, e: u32, f: u32, g: u32) -> u32 {\n    let work = a + b + c + d + e;\n    work + 2 * (f + g)\n}\n",
  "survivor": "pub fn run(n: u32) -> u32 {\n    let price = cost(n);\n    // n treba i posle poziva, a cost sme da potroši edi.\n    price - n\n}\n\n#[inline(never)]\npub fn cost(count: u32) -> u32 {\n    count * 10 + 5\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 4;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
