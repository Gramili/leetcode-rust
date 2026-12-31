// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "boxed": "pub struct Board {\n    pub cells: [u32; 64],\n}\n\npub fn run(n: u32) -> u32 {\n    let board = better(n);\n    board.cells[0]\n}\n\n#[inline(never)]\nfn better(n: u32) -> Box<Board> {\n    let a = make(3 * n % 10);\n    let b = make(7 * n % 10);\n    // Ista odluka, ali izlazi samo adresa.\n    if a.cells[0] >= b.cells[0] { a } else { b }\n}\n\n#[inline(never)]\nfn make(first: u32) -> Box<Board> {\n    let mut cells = [0; 64];\n    cells[0] = first;\n    Box::new(Board { cells })\n}\n",
  "choose": "pub struct Board {\n    pub cells: [u32; 64],\n}\n\npub fn run(n: u32) -> u32 {\n    let board = better(n);\n    board.cells[0]\n}\n\n#[inline(never)]\nfn better(n: u32) -> Board {\n    let a = make(3 * n % 10);\n    let b = make(7 * n % 10);\n    // Koja izlazi, zna se tek kad postoje obe.\n    if a.cells[0] >= b.cells[0] { a } else { b }\n}\n\n#[inline(never)]\nfn make(first: u32) -> Board {\n    let mut cells = [0; 64];\n    cells[0] = first;\n    Board { cells }\n}\n",
  "direct": "pub struct Board {\n    pub cells: [u32; 64],\n}\n\npub fn run(n: u32) -> u32 {\n    let board = make(n);\n    board.cells[0] + board.cells[63]\n}\n\n// Bez ove oznake bi telo moglo da se ugradi u run, pa poziva ne bi ni bilo.\n#[inline(never)]\nfn make(n: u32) -> Board {\n    let mut cells = [0; 64];\n    cells[0] = n;\n    cells[63] = 2 * n;\n    Board { cells }\n}\n",
  "touched": "pub struct Board {\n    pub cells: [u32; 64],\n}\n\npub fn run(n: u32) -> u32 {\n    let board = make(n);\n    board.cells[0] + board.cells[63]\n}\n\n#[inline(never)]\nfn make(n: u32) -> Board {\n    // Tabla stiže iz drugog poziva, pa se ovde samo dopuni.\n    let mut half = start(n);\n    half.cells[63] = 5;\n    half\n}\n\n#[inline(never)]\nfn start(n: u32) -> Board {\n    let mut cells = [0; 64];\n    cells[0] = n;\n    Board { cells }\n}\n",
  "no_size": "pub fn run(n: u32) -> u32 {\n    let row = make(n);\n    row[0]\n}\n\n// Koliko će polja biti, zavisi od n. U tipu tog broja nema.\nfn make(n: u32) -> [u32] {\n    let cells = vec![n; n as usize].into_boxed_slice();\n    *cells\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 8;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {},
 "concepts": []
};
