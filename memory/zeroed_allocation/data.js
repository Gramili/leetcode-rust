// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.
window.LC_DATA = {
 "sources": {
  "by_hand": "/// Toliko sedišta ima u sali. Nula znači: slobodno.\nconst SEATS: usize = 8;\n\n/// Označi prvih n sedišta, i vrati koliko je bilo upisa.\npub fn run(n: usize) -> usize {\n    // Blok je naš, ali šta u njemu piše, ne zna niko.\n    let mut taken: Vec<u8> = Vec::with_capacity(SEATS);\n    let mut writes = 0;\n    while taken.len() < SEATS {\n        taken.push(0);\n        writes += 1;\n    }\n    for seat in taken.iter_mut().take(n) {\n        *seat = 1;\n        writes += 1;\n    }\n    writes\n}\n",
  "by_macro": "use std::alloc::{GlobalAlloc, Layout, System};\nuse std::cell::Cell;\nuse std::hint::black_box;\n\nthread_local!(pub static ZEROED: Cell<usize> = const { Cell::new(0) });\n\n/// Radi isto što i sistemski alokator, a uz to broji zahteve\n/// za blokom u kome su već nule.\nstruct Watching;\n\n// SAFETY: sav posao radi System, sa istim argumentima.\nunsafe impl GlobalAlloc for Watching {\n    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {\n        unsafe { System.alloc(layout) }\n    }\n    unsafe fn alloc_zeroed(&self, layout: Layout) -> *mut u8 {\n        ZEROED.set(ZEROED.get() + 1);\n        unsafe { System.alloc_zeroed(layout) }\n    }\n    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {\n        unsafe { System.dealloc(ptr, layout) }\n    }\n}\n\n#[global_allocator]\nstatic WATCHING: Watching = Watching;\n\n/// Sopstveni tip oko broja.\n#[derive(Clone)]\npub struct Points(pub u32);\n\npub fn run(n: usize) -> String {\n    ZEROED.set(0);\n    let a = vec![0u32; 4];\n    // Vrednost se sazna tek dok program radi.\n    let over = n.saturating_sub(3) as u32;\n    let b = vec![over; 4];\n    let c = vec![-0.0f32; 4];\n    let d = vec![Points(0); 4];\n    // Bez ovoga bi prevodilac smeo da izbaci nizove.\n    black_box((&a, &b, &c, &d));\n    format!(\"{} od 4\", ZEROED.get())\n}\n",
  "first_write": "use std::fs::File;\nuse std::io::Read;\n\nconst PAGE: usize = 4096;\n/// Toliko brojeva od po 4 bajta staje na stranicu.\nconst EACH: usize = PAGE / 4;\n/// 64 cele stranice, i jedna više jer blok ne počinje na granici.\nconst SIZE: usize = 65 * EACH;\n\n/// Koliko puta je ova nit do sada čekala stranicu. Samo Linux.\nfn faults() -> usize {\n    let mut text = [0; 512];\n    let mut file = File::open(\"/proc/thread-self/stat\").expect(\"Linux\");\n    let len = file.read(&mut text).expect(\"čitanje\");\n    let text = String::from_utf8_lossy(&text[..len]);\n    // Iza imena programa, koje je u zagradi, to je osmi podatak.\n    let rest = text.rsplit(')').next().unwrap_or_default();\n    let field = rest.split_whitespace().nth(7).expect(\"minflt\");\n    field.parse().expect(\"broj\")\n}\n\n/// Upiše po jedan broj u n stranica, i vrati koliko se čekalo.\nfn write(pages: &mut [u32], n: usize, value: u32) -> usize {\n    let before = faults();\n    for page in pages.chunks_mut(EACH).take(n) {\n        page[0] = value;\n    }\n    faults() - before\n}\n\npub fn run(n: usize) -> String {\n    let mut table = vec![0u32; SIZE];\n    let skip = table.as_ptr().align_offset(PAGE);\n    let first = write(&mut table[skip..], n, 1);\n    let second = write(&mut table[skip..], n, 2);\n    format!(\"{first} {second}\")\n}\n",
  "reused": "/// Prostor koji je stigao prazan, i izdaje se u jednakim delovima.\nstruct Pool {\n    bytes: Vec<u8>,\n    size: usize,\n    /// Od ovog mesta nadalje još niko nije ništa dobio.\n    fresh: usize,\n    /// Mesto vraćenog dela, ako ga ima.\n    free: Option<usize>,\n}\n\nimpl Pool {\n    /// Mesto dela punog nula, i koliko ih je trebalo upisati.\n    fn alloc_zeroed(&mut self) -> (usize, usize) {\n        if let Some(at) = self.free.take() {\n            // U vraćenom delu su tuđi bajtovi.\n            self.bytes[at..at + self.size].fill(0);\n            return (at, self.size);\n        }\n        let at = self.fresh;\n        self.fresh += self.size;\n        // Ovde još niko nije pisao: nule su već tu.\n        (at, 0)\n    }\n\n    /// Bajtove ne dira; samo zapamti da je deo slobodan.\n    fn dealloc(&mut self, at: usize) {\n        self.free = Some(at);\n    }\n}\n\npub fn run(n: usize) -> String {\n    let bytes = vec![0; 8];\n    let mut pool = Pool {\n        bytes,\n        size: n,\n        fresh: 0,\n        free: None,\n    };\n    let (a, first) = pool.alloc_zeroed();\n    pool.bytes[a..a + n].fill(7);\n    pool.dealloc(a);\n    let (_b, second) = pool.alloc_zeroed();\n    let (_c, third) = pool.alloc_zeroed();\n    format!(\"{first} {second} {third}\")\n}\n"
 },
 "main": "fn main() {\n    let name = String::from(\"Ana\");\n    let year = 2026;\n    // Niko je ne čita, ali stoji na stack-u do kraja.\n    let _spare = 7;\n    let count = 3;\n    println!(\"Zdravo, {name}!\");\n\n    let result = run(count);\n\n    println!(\"{count} -> {result}\");\n    println!(\"{name}, {year}\");\n}\n",
 "bench": {
  "nule": [
   {
    "n": 1000,
    "by_hand": null,
    "by_macro": null,
    "reused": 61.5,
    "first_write": null,
    "hand_reused": 40.1,
    "hand_full": null,
    "macro_full": null
   },
   {
    "n": 10000,
    "by_hand": null,
    "by_macro": null,
    "reused": 243.8,
    "first_write": null,
    "hand_reused": 240.1,
    "hand_full": null,
    "macro_full": null
   },
   {
    "n": 100000,
    "by_hand": null,
    "by_macro": null,
    "reused": 3310.1,
    "first_write": null,
    "hand_reused": 3339.4,
    "hand_full": null,
    "macro_full": null
   },
   {
    "n": 1000000,
    "by_hand": 378380.4,
    "by_macro": 9676.1,
    "reused": 47003.9,
    "first_write": 351751.4,
    "hand_reused": 46139.1,
    "hand_full": 422549.5,
    "macro_full": 369658.3
   },
   {
    "n": 10000000,
    "by_hand": 3914917.6,
    "by_macro": 11249.9,
    "reused": 600585.8,
    "first_write": 3702287.6,
    "hand_reused": 592050.3,
    "hand_full": 4648599,
    "macro_full": 3962180.4
   },
   {
    "n": 30000000,
    "by_hand": 13597812.5,
    "by_macro": 12002.2,
    "reused": 3998897.6,
    "first_write": 13083562,
    "hand_reused": 4017919.8,
    "hand_full": 18037788.5,
    "macro_full": 13652495.5
   }
  ]
 },
 "concepts": []
};
