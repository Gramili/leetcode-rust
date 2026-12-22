//! Umetanje: svaki novi broj ide na sva mesta u svim kraćim redosledima.
//! Vreme O(n · n!), dodatna memorija O(n!).

pub fn permute(nums: Vec<i32>) -> Vec<Vec<i32>> {
    // Jedini redosled od nula brojeva je prazan. Od njega sve kreće.
    let mut orders = vec![Vec::new()];
    for (count, x) in nums.into_iter().enumerate() {
        // U redosledu od count brojeva postoji count + 1 mesto za novi.
        let mut longer = Vec::with_capacity(orders.len() * (count + 1));
        for order in &orders {
            for at in 0..=count {
                // Nov spisak odmah dobija prostor i za broj koji dolazi.
                let mut next = Vec::with_capacity(count + 1);
                next.extend_from_slice(order);
                // Svi od mesta at nadalje se pomere za jedno udesno.
                next.insert(at, x);
                longer.push(next);
            }
        }
        // Kraći redosledi više ne trebaju, pa se njihova memorija vraća.
        orders = longer;
    }
    orders
}
