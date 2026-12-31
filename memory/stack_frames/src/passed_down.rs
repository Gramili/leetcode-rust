pub fn run(n: i32) -> i32 {
    let mut sum = n * 10;
    checkout(&mut sum);
    sum
}

fn checkout(total: &mut i32) {
    let fee = 5;
    // Ista adresa ide dalje, u još dublji okvir.
    add(total, fee);
}

fn add(target: &mut i32, amount: i32) {
    *target += amount;
}
