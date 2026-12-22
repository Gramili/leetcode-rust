//! Ring buffer od nule: red u kome niko ne mora da se pomera.

pub mod ring;
pub mod shifting;
pub mod two_stacks;

/// Isti prsten sa ostatkom pri deljenju umesto maske, samo za merenje.
pub mod modulo {
    pub struct Queue<T> {
        slots: Vec<Option<T>>,
        head: usize,
        len: usize,
    }

    impl<T> Queue<T> {
        pub fn with_capacity(size: usize) -> Queue<T> {
            let slots = (0..size.max(1)).map(|_| None).collect();
            Queue {
                slots,
                head: 0,
                len: 0,
            }
        }

        /// Pun red odbija i vraća element.
        pub fn push(&mut self, item: T) -> Result<(), T> {
            if self.len == self.slots.len() {
                return Err(item);
            }
            let at = (self.head + self.len) % self.slots.len();
            self.slots[at] = Some(item);
            self.len += 1;
            Ok(())
        }

        pub fn pop(&mut self) -> Option<T> {
            let item = self.slots[self.head].take()?;
            self.head = (self.head + 1) % self.slots.len();
            self.len -= 1;
            Some(item)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{modulo, ring, shifting, two_stacks};
    use std::collections::VecDeque;
    use std::rc::Rc;

    fn next(seed: &mut u64) -> u64 {
        *seed ^= *seed << 13;
        *seed ^= *seed >> 7;
        *seed ^= *seed << 17;
        *seed
    }

    /// Red čas raste, čas se prazni, pa prsten obiđe krug mnogo puta.
    #[test]
    fn all_match_vecdeque() {
        let mut std = VecDeque::new();
        let mut a = shifting::Queue::new();
        let mut b = two_stacks::Queue::new();
        let mut c = ring::Queue::new();
        let mut d = modulo::Queue::with_capacity(200_000);
        let mut seed = 5;
        for step in 0..200_000u32 {
            let grows = (step / 500) % 2 == 0;
            let pushes = if grows { 6 } else { 4 };
            if next(&mut seed) % 10 < pushes {
                std.push_back(step);
                a.push(step);
                b.push(step);
                c.push(step);
                d.push(step).unwrap();
            } else {
                let want = std.pop_front();
                assert_eq!(a.pop(), want);
                assert_eq!(b.pop(), want);
                assert_eq!(c.pop(), want);
                assert_eq!(d.pop(), want);
            }
            assert_eq!(
                (a.len(), b.len(), c.len()),
                (std.len(), std.len(), std.len())
            );
        }
    }

    /// Početni primer sa stranice.
    #[test]
    fn page_example() {
        let mut q = ring::Queue::new();
        let mut out = Vec::new();
        for op in [1, 2, 3, 0, 0, 4, 5, 6, 0, 7] {
            if op == 0 {
                out.extend(q.pop());
            } else {
                q.push(op);
            }
        }
        assert_eq!(out, [1, 2, 3]);
        let rest: Vec<i32> = std::iter::from_fn(|| q.pop()).collect();
        assert_eq!(rest, [4, 5, 6, 7]);
    }

    /// Izvađen element više niko ne drži: `take` ostavi `None`.
    #[test]
    fn a_popped_item_is_released() {
        let item = Rc::new(1);
        let mut q = ring::Queue::new();
        q.push(Rc::clone(&item));
        drop(q.pop());
        assert_eq!(Rc::strong_count(&item), 1);
    }

    #[test]
    fn a_full_fixed_ring_refuses() {
        let mut q = modulo::Queue::with_capacity(2);
        assert_eq!((q.push(1), q.push(2), q.push(3)), (Ok(()), Ok(()), Err(3)));
    }
}
