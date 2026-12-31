use std::sync::Arc;

pub fn run(nums: &[i32]) -> String {
    let a = Arc::new(nums.to_vec());
    let b = Arc::clone(&a);
    // Redosled koji dve niti mogu da naprave: obe prvo pitaju...
    let ask_a = Arc::try_unwrap(a);
    let ask_b = Arc::try_unwrap(b);
    // ...pa tek onda obe odbace ono što je stiglo u grešci.
    let got_a = ask_a.ok();
    let got_b = ask_b.ok();
    format!("{got_a:?} {got_b:?}")
}
