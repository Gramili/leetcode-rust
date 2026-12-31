use std::collections::VecDeque;
use std::sync::{Condvar, Mutex};

/// Dokumenti koji čekaju štampu. `closed`: novih više neće biti.
#[derive(Default)]
pub struct State {
    pub jobs: VecDeque<String>,
    pub closed: bool,
}

#[derive(Default)]
pub struct Queue {
    pub state: Mutex<State>,
    /// Ovde spava onaj ko čeka da se `state` promeni.
    pub changed: Condvar,
}

impl Queue {
    pub fn push(&self, job: &str) {
        self.state.lock().unwrap().jobs.push_back(job.to_string());
        // Podatak je već upisan pod bravom, sada se samo javlja.
        self.changed.notify_one();
    }

    pub fn close(&self) {
        self.state.lock().unwrap().closed = true;
        // Kraj se tiče svih koji čekaju, ne samo jednog.
        self.changed.notify_all();
    }

    /// Sledeći dokument, ili `None` kad je red zatvoren.
    pub fn take(&self) -> Option<String> {
        let mut state = self.state.lock().unwrap();
        if state.jobs.is_empty() && !state.closed {
            // Računa se da posle buđenja posla sigurno ima.
            state = self.changed.wait(state).unwrap();
        }
        state.jobs.pop_front()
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
