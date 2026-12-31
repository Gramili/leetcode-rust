use std::collections::VecDeque;
use std::sync::Mutex;

/// Dokumenti koji čekaju štampu. `closed`: novih više neće biti.
#[derive(Default)]
pub struct State {
    pub jobs: VecDeque<String>,
    pub closed: bool,
}

#[derive(Default)]
pub struct Queue {
    pub state: Mutex<State>,
}

impl Queue {
    pub fn push(&self, job: &str) {
        self.state.lock().unwrap().jobs.push_back(job.to_string());
    }

    pub fn close(&self) {
        self.state.lock().unwrap().closed = true;
    }

    /// Sledeći dokument, ili `None` kad je red zatvoren.
    pub fn take(&self) -> Option<String> {
        loop {
            let mut state = self.state.lock().unwrap();
            if let Some(job) = state.jobs.pop_front() {
                return Some(job);
            }
            if state.closed {
                return None;
            }
            // Ništa novo: otključaj, i odmah pitaj ponovo.
        }
    }
}

/// Nit štampača: radi dok ne dobije `None`.
pub fn print_all(queue: &Queue) -> Vec<String> {
    let mut printed = Vec::new();
    while let Some(job) = queue.take() {
        printed.push(job);
    }
    printed
}
