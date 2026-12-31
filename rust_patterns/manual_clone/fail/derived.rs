use std::sync::Arc;
use std::sync::atomic::{AtomicU32, Ordering};

/// Brojač računa. Namerno bez `Clone`: kopija bi izdala iste brojeve.
pub struct Numbers {
    next: AtomicU32,
}

impl Numbers {
    pub fn new(first: u32) -> Numbers {
        let next = AtomicU32::new(first);
        Numbers { next }
    }

    /// Izda broj i odmah pripremi sledeći.
    pub fn take(&self) -> u32 {
        self.next.fetch_add(1, Ordering::Relaxed)
    }
}

/// Ručka: ko je ima, dolazi do zajedničkog podatka.
#[derive(Clone)]
pub struct Shared<T> {
    inner: Arc<T>,
}

impl<T> Shared<T> {
    pub fn new(value: T) -> Shared<T> {
        let inner = Arc::new(value);
        Shared { inner }
    }

    pub fn get(&self) -> &T {
        &self.inner
    }
}

/// Računi redom; `sales` kaže koja kasa kuca svaki od njih.
pub fn run(first: u32, registers: usize, sales: &[usize]) -> Vec<u32> {
    let shared = Shared::new(Numbers::new(first));
    // Svaka kasa treba da dobije svoju ručku, a brojač je jedan.
    let open = |_| shared.clone();
    let all: Vec<_> = (0..registers).map(open).collect();
    sales.iter().map(|&r| all[r].get().take()).collect()
}
