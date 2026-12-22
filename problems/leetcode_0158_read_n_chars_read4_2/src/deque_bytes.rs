//! Sve što read4 donese ide u red, a `read` uzima znak po znak sa
//! početka reda. Vreme O(n) po pozivu, dodatna memorija O(1).
use std::collections::VecDeque;

pub struct Reader<F> {
    read4: F,
    // Pročitani, a još nepredati znakovi; nikad ih nema više od 3 između
    // dva poziva.
    queue: VecDeque<u8>,
}

impl<F: FnMut(&mut [u8; 4]) -> usize> Reader<F> {
    pub fn new(read4: F) -> Self {
        Reader {
            read4,
            queue: VecDeque::with_capacity(4),
        }
    }

    pub fn read(&mut self, buf: &mut [u8], n: usize) -> usize {
        let mut total = 0;
        while total < n {
            if self.queue.is_empty() {
                let mut buf4 = [0u8; 4];
                let got = (self.read4)(&mut buf4);
                if got == 0 {
                    break;
                }
                self.queue.extend(&buf4[..got]);
            }
            // Jedan znak iz reda u buf; red sigurno nije prazan.
            buf[total] = self.queue.pop_front().unwrap();
            total += 1;
        }
        total
    }
}
