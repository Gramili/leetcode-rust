//! Uredi brojeve po bajtovima, bez poređenja, pa prebroj kao posle sortiranja.
//! Vreme O(n) (najviše četiri prolaza), dodatna memorija O(n).

pub fn longest_consecutive(nums: Vec<i32>) -> i32 {
    // Za nekoliko stotina brojeva su 4 · 256 brojača više posla od
    // celog sortiranja, pa se uzima obično. Granica je stalna, pa to
    // ne menja O(n).
    const SMALL: usize = 256;
    // Okrenut bit znaka: negativni brojevi postaju manji neoznačeni
    // brojevi od pozitivnih, pa je redosled isti kao kod i32. Isti
    // komad memorije se koristi i za ključeve.
    const SIGN: u32 = 1 << 31;
    let flip = |x: i32| x as u32 ^ SIGN;
    let mut keys: Vec<u32> = nums.into_iter().map(flip).collect();
    let n = keys.len();
    if n < SMALL {
        keys.sort_unstable();
    } else {
        // Sva četiri prebrojavanja u jednom prolazu: koliko ključeva
        // ima koju vrednost kog bajta.
        let mut count = [[0usize; 256]; 4];
        for &key in &keys {
            for (byte, table) in count.iter_mut().enumerate() {
                table[(key >> (8 * byte) & 0xFF) as usize] += 1;
            }
        }
        let mut spare = vec![0; n];
        for (byte, table) in count.iter_mut().enumerate() {
            // Svi imaju isti bajt: prolaz ništa ne bi pomerio.
            if table.contains(&n) {
                continue;
            }
            // Broj ključeva sa manjim bajtom je mesto prvog sa ovim.
            let mut start = 0;
            for slot in table.iter_mut() {
                (*slot, start) = (start, start + *slot);
            }
            // Prepisivanje redom čuva poredak po nižim bajtovima.
            for &key in &keys {
                let slot = &mut table[(key >> (8 * byte) & 0xFF) as usize];
                spare[*slot] = key;
                *slot += 1;
            }
            std::mem::swap(&mut keys, &mut spare);
        }
    }
    let (mut best, mut run) = (0, 0);
    for k in 0..n {
        // Ključevi su uređeni, pa razlika nije negativna.
        run = match k.checked_sub(1).map(|j| keys[k] - keys[j]) {
            Some(0) => run,
            Some(1) => run + 1,
            _ => 1,
        };
        best = best.max(run);
    }
    best
}
