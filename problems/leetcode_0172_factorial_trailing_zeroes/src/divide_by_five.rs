//! Ležandrova formula: n/5 + n/25 + n/125 + ..., uzastopnim deljenjem.

/// Svaki krug broji jedan sloj petica: prvo po jednu iz svakog umnoška
/// broja 5, pa još po jednu iz umnožaka broja 25, pa 125...
pub fn trailing_zeroes(mut n: i32) -> i32 {
    let mut zeros = 0;
    while n > 0 {
        // posle k krugova ovo je početno n / 5^k; deli se broj, a ne
        // množi stepen petice, pa ništa ne može da se prelije
        n /= 5;
        zeros += n;
    }
    zeros
}
