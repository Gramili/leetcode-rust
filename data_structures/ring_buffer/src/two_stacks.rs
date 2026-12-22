/// Red od dva steka: u jedan se stavlja, iz drugog se uzima.
pub struct Queue<T> {
    inbox: Vec<T>,
    outbox: Vec<T>,
}

impl<T> Queue<T> {
    pub fn new() -> Queue<T> {
        Queue {
            inbox: Vec::new(),
            outbox: Vec::new(),
        }
    }

    pub fn len(&self) -> usize {
        self.inbox.len() + self.outbox.len()
    }

    pub fn is_empty(&self) -> bool {
        self.len() == 0
    }

    pub fn push(&mut self, item: T) {
        self.inbox.push(item);
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.outbox.is_empty() {
            // Presipanje okrene redosled: najstariji dođe na vrh.
            while let Some(item) = self.inbox.pop() {
                self.outbox.push(item);
            }
        }
        self.outbox.pop()
    }
}

impl<T> Default for Queue<T> {
    fn default() -> Queue<T> {
        Queue::new()
    }
}
