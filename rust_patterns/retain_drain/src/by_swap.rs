/// Obaveštenje koje čeka na slanje; može da se otkaže dok čeka.
#[derive(Debug, Clone, PartialEq)]
pub struct Job {
    pub name: String,
    pub cancelled: bool,
}

/// Izbaci otkazane, pa uzmi najviše `size` prvih za slanje.
pub fn next_batch(queue: &mut Vec<Job>, size: usize) -> Vec<Job> {
    let mut i = 0;
    while i < queue.len() {
        if queue[i].cancelled {
            // Poslednji dolazi na upražnjeno mesto, ostali stoje.
            queue.swap_remove(i);
        } else {
            // Dalje se ide samo kad je ovaj pregledan i ostaje.
            i += 1;
        }
    }
    let size = size.min(queue.len());
    queue.drain(..size).collect()
}
