use std::sync::mpsc::{Receiver, Sender, channel};
use std::thread;

/// Filter: uzima iz jedne cevi, radi svoje, i stavlja u sledeću.
/// Ne zna ko je pre njega ni ko je posle.
fn filter<A, B>(from: Receiver<A>, to: Sender<B>, f: impl Fn(A) -> B) {
    for item in from {
        // Greška znači da sledećeg koraka više nema.
        if to.send(f(item)).is_err() {
            return;
        }
    }
}

/// Svaki korak ima svoju nit, a između njih su cevi bez granice.
pub fn run<S: Send, T: Send>(
    files: Vec<u32>,
    read: impl Fn(u32) -> S + Send,
    shrink: impl Fn(S) -> T + Send,
    save: impl Fn(T) -> u32,
) -> Vec<u32> {
    // Cev bez granice: `send` nikad ne čeka.
    let (raw_in, raw_out) = channel();
    let (small_in, small_out) = channel();
    thread::scope(|scope| {
        scope.spawn(move || {
            for file in files {
                if raw_in.send(read(file)).is_err() {
                    return;
                }
            }
        });
        scope.spawn(move || filter(raw_out, small_in, shrink));
        // Poslednji korak radi ova nit. Kraj stiže sam: kad čitanje
        // završi, njegova cev se zatvori, pa redom i sledeća.
        small_out.into_iter().map(save).collect()
    })
}
