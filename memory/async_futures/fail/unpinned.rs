use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll, Waker};

struct Pause {
    asked: bool,
}

impl Future for Pause {
    type Output = ();

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<()> {
        if self.asked {
            return Poll::Ready(());
        }
        // Prvi put još nije gotovo. Usput javi da vredi pitati opet.
        self.asked = true;
        cx.waker().wake_by_ref();
        Poll::Pending
    }
}

async fn look(text: &str) -> String {
    let mut letters = [b'.'; 8];
    letters[..text.len()].copy_from_slice(text.as_bytes());
    // Pogled na promenljivu istog tela, potreban i posle čekanja.
    let view = &letters[..text.len()];
    Pause { asked: false }.await;
    String::from_utf8_lossy(view).into_owned()
}

pub fn run(text: &str) -> String {
    let mut fut = look(text);
    let mut cx = Context::from_waker(Waker::noop());
    let first = Pin::new(&mut fut).poll(&mut cx);
    assert!(first.is_pending());
    // Sele se slova, a view pamti staru adresu.
    let mut moved = fut;
    match Pin::new(&mut moved).poll(&mut cx) {
        Poll::Ready(done) => done,
        Poll::Pending => String::from("još nije gotovo"),
    }
}
