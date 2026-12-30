//! Red po red: prvi red uzme jedan novčić, drugi dva, dok ih ima.
//! Vreme O(√n), dodatna memorija O(1).

pub fn arrange_coins(n: i32) -> i32 {
    let mut left = n;
    let mut row = 1;

    // Red broj `row` traži tačno `row` novčića. Poredi se pre oduzimanja,
    // pa `left` nikad ne postane negativan.
    while left >= row {
        left -= row;
        row += 1;
    }

    // Na redu broj `row` je zapelo; pun je onaj pre njega.
    row - 1
}
