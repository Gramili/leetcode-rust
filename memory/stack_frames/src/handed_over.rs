pub fn run(n: i32) -> i32 {
    let list: Vec<i32> = (1..=n).collect();
    let back = doubled(list);
    back.iter().sum()
}

fn doubled(mut items: Vec<i32>) -> Vec<i32> {
    for x in &mut items {
        *x *= 2;
    }
    // Vlasnik izlazi iz okvira pre nego što okvir nestane.
    items
}
