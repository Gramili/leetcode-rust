/// Obaveštenje koje čeka na slanje; može da se otkaže dok čeka.
#[derive(Debug, Clone, PartialEq)]
pub struct Job {
    pub name: String,
    pub cancelled: bool,
}

/// Izbaci otkazane, pa uzmi najviše `size` prvih za slanje.
pub fn next_batch(queue: &mut Vec<Job>, size: usize) -> Vec<Job> {
    // Uslov kaže ko ostaje, a ne ko se izbacuje.
    queue.retain(|job| !job.cancelled);
    // Raspon duži od reda bi srušio program.
    let size = size.min(queue.len());
    // Prvih nekoliko izlazi zajedno, a ostatak se pomeri jednom.
    queue.drain(..size).collect()
}
