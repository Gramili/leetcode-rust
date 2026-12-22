use std::sync::mpsc::{Receiver, SyncSender, sync_channel};
use std::thread;

/// Filter: uzima iz jedne cevi, radi svoje, i stavlja u sledeću.
/// Ne zna ko je pre njega ni ko je posle.
fn filter<A, B>(from: Receiver<A>, to: SyncSender<B>, f: impl Fn(A) -> B) {
    for item in from {
        // Kad je cev puna, `send` čeka da se oslobodi mesto.
        if to.send(f(item)).is_err() {
            return;
        }
    }
}

/// Svaki korak ima svoju nit, a između njih su cevi
/// sa po `room` mesta.
pub fn run<S: Send, T: Send>(
    files: Vec<u32>,
    // Svako mesto je jedna slika koju memorija mora da primi.
    room: usize,
    read: impl Fn(u32) -> S + Send,
    shrink: impl Fn(S) -> T + Send,
    save: impl Fn(T) -> u32,
) -> Vec<u32> {
    let (raw_in, raw_out) = sync_channel(room);
    let (small_in, small_out) = sync_channel(room);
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
