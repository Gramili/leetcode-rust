/// Red u krugu: posle poslednjeg mesta dolazi nulto.
pub struct Queue<T> {
    slots: Vec<Option<T>>,
    /// Mesto najstarijeg elementa.
    head: usize,
    len: usize,
}

impl<T> Queue<T> {
    pub fn new() -> Queue<T> {
        // Broj mesta je uvek stepen dvojke, zbog maske.
        let slots = (0..4).map(|_| None).collect();
        Queue {
            slots,
            head: 0,
            len: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn is_empty(&self) -> bool {
        self.len == 0
    }

    pub fn push(&mut self, item: T) {
        if self.len == self.slots.len() {
            self.grow();
        }
        let mask = self.slots.len() - 1;
        // Prvo slobodno mesto je iza poslednjeg, ukrug.
        self.slots[(self.head + self.len) & mask] = Some(item);
        self.len += 1;
    }

    pub fn pop(&mut self) -> Option<T> {
        // Iz praznog reda izlazi None, i ništa se ne pomera.
        let item = self.slots[self.head].take()?;
        self.head = (self.head + 1) & (self.slots.len() - 1);
        self.len -= 1;
        Some(item)
    }

    /// Dvaput veći krug, u kome najstariji opet dolazi na mesto 0.
    fn grow(&mut self) {
        self.slots.rotate_left(self.head);
        self.head = 0;
        let size = self.slots.len() * 2;
        self.slots.resize_with(size, || None);
    }
}

impl<T> Default for Queue<T> {
    fn default() -> Queue<T> {
        Queue::new()
    }
}
