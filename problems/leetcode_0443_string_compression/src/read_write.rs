//! Čitanje i pisanje u istom nizu: pisanje nikad ne pretekne čitanje.
//! Vreme O(n), dodatna memorija O(1). Izabrano rešenje.

pub fn compress(chars: &mut Vec<char>) -> i32 {
    let (mut read, mut write) = (0, 0);
    while read < chars.len() {
        // Cela grupa se pročita pre nego što se išta upiše.
        let letter = chars[read];
        let same = chars[read..].iter().take_while(|c| **c == letter);
        let mut run = same.count();
        read += run;

        chars[write] = letter;
        write += 1;
        if run > 1 {
            // Koliko cifara ima broj: 9 je jedna, 10 su dve.
            let digits = run.ilog10() as usize + 1;
            // Cifre se dobijaju od jedinica, pa se mesta pune otpozadi.
            for slot in chars[write..write + digits].iter_mut().rev() {
                *slot = char::from(b'0' + (run % 10) as u8);
                run /= 10;
            }
            write += digits;
        }
    }
    write as i32
}
