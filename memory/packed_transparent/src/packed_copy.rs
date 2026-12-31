use std::mem::size_of_val;

// Redom kako piše, i bez ijednog praznog bajta.
#[repr(C, packed)]
pub struct Row {
    pub kind: u8,
    pub amount: u32,
}

pub fn run(nums: &[u32]) -> String {
    let record = |&amount: &u32| Row { kind: 1, amount };
    let rows: Vec<Row> = nums.iter().map(record).collect();
    let bytes = size_of_val(&rows[..]);
    let mut sum = 0;
    for row in &rows {
        // Kopija četiri bajta, sa bilo kog mesta.
        let copy = row.amount;
        sum += copy;
    }
    format!("{sum} {bytes}")
}
