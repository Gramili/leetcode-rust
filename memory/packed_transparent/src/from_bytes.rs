use std::mem::size_of_val;

// Običan zapis: raspored bira prevodilac.
pub struct Row {
    pub kind: u8,
    pub amount: u32,
}

pub fn run(nums: &[u32]) -> String {
    // Ovako bi stiglo iz fajla: vrsta, pa četiri bajta iznosa.
    let mut file: Vec<u8> = Vec::with_capacity(5 * nums.len());
    for amount in nums {
        file.push(1);
        file.extend(amount.to_le_bytes());
    }
    let mut rows: Vec<Row> = Vec::with_capacity(nums.len());
    for c in file.chunks_exact(5) {
        let amount = u32::from_le_bytes([c[1], c[2], c[3], c[4]]);
        rows.push(Row { kind: c[0], amount });
    }
    // Pogled na polje sada sme.
    let look: &u32 = &rows[0].amount;
    format!("{look} {} {}", file.len(), size_of_val(&rows[..]))
}
