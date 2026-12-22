//! Jedan prolaz: zbir cifara nikad ne pređe 9, jer se devetka odmah baci.

/// Posle svake cifre `root` je odgovor za do tada pročitane cifre.
pub fn add_digits(num: i32) -> i32 {
    let (mut rest, mut root) = (num, 0);
    while rest > 0 {
        root += rest % 10;
        if root > 9 {
            // 10 do 18: zbir dve cifre tog broja je baš za 9 manji
            root -= 9;
        }
        rest /= 10;
    }
    root
}
