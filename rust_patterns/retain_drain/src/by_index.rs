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
            // Svi iza ovog mesta dolaze za jedno ulevo.
            queue.remove(i);
        }
        // Greška: posle brisanja je ovde već stigao sledeći.
        i += 1;
    }
    let mut batch = Vec::new();
    while batch.len() < size && !queue.is_empty() {
        // I ovo svaki put pomeri ceo ostatak reda.
        batch.push(queue.remove(0));
    }
    batch
}
