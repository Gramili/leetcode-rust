//! Uredi brojeve po bajtovima, bez ijednog poređenja, pa prođi kroz susede.
//! Vreme O(n) (najviše četiri prolaza), dodatna memorija O(n).

pub fn maximum_gap(nums: Vec<i32>) -> i32 {
    // Brojevi nisu negativni, pa je redosled u u32 isti kao u i32.
    let mut keys: Vec<u32> = nums.into_iter().map(|x| x as u32).collect();
    let n = keys.len();
    // Za svaki od četiri bajta: koliko ključeva ima koju vrednost.
    // Sva četiri prebrojavanja idu u jednom prolazu.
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
    // Uređeno je: najveća razlika susednih, kao posle sortiranja.
    let gaps = keys.windows(2).map(|w| w[1] - w[0]);
    gaps.max().unwrap_or(0) as i32
}
