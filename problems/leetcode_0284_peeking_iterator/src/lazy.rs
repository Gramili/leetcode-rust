//! Broj se iz izvora vadi tek kad neko pita, kao kod std peekable.
//! Svaki poziv O(1); memorija O(1).

pub struct PeekingIterator<I: Iterator<Item = i32>> {
    source: I,
    // None: nije gledano. Some(None): gledano, i to je kraj.
    // Some(Some(x)): gledano, x čeka da ga neko uzme.
    peeked: Option<Option<i32>>,
}

impl<I: Iterator<Item = i32>> PeekingIterator<I> {
    pub fn new(source: I) -> Self {
        // Izvor još nije ni dodirnut.
        PeekingIterator {
            source,
            peeked: None,
        }
    }

    /// Pogled koji izvor pita samo prvi put, a posle čita odloženo.
    fn look(&mut self) -> Option<i32> {
        *self.peeked.get_or_insert_with(|| self.source.next())
    }

    /// Sledeći broj, ali ostaje na redu. Možda vadi, pa mora &mut self.
    pub fn peek(&mut self) -> i32 {
        self.look().expect("peek samo kad ima još")
    }

    // Clippy bi hteo trait Iterator; potpis je ovde zadao LeetCode.
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> i32 {
        // take isprazni polje: sledeći pogled opet pita izvor.
        let value = match self.peeked.take() {
            Some(waiting) => waiting,
            None => self.source.next(),
        };
        value.expect("next samo kad ima još")
    }

    pub fn has_next(&mut self) -> bool {
        self.look().is_some()
    }
}
