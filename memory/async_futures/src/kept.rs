use std::future::Future;
use std::pin::{Pin, pin};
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

async fn label(text: &str) -> String {
    let word = String::from(text);
    let all = word.len();
    let last = all - 1;
    // Posle ovog reda trebaju još samo word i last.
    Pause { asked: false }.await;
    format!("{word}{last}")
}

pub fn run(text: &str) -> String {
    let mut fut = pin!(label(text));
    let mut cx = Context::from_waker(Waker::noop());
    let first = fut.as_mut().poll(&mut cx);
    assert!(first.is_pending());
    // Isto pitanje drugi put: telo nastavlja tamo gde je stalo.
    match fut.as_mut().poll(&mut cx) {
        Poll::Ready(done) => done,
        Poll::Pending => String::from("još nije gotovo"),
    }
}
