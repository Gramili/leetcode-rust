//! Actor model: rezervacija mesta u sali. Brava po koraku, akter sa
//! sandučićem i odgovorom, i akter pod nadzorom koji posle pada nastavlja.
//!
//! Do stanja aktera se kroz adresu ne može doći:
//!
//! ```compile_fail,E0609
//! let (hall, _messages) = arch_actor_model::actor::mailbox(4);
//! println!("{:?}", hall.seats);
//! ```
//!
//! Kraj sandučića iz kog se čita je jedan, i ne može da se umnoži. Zato dva
//! aktera ne mogu da dele isto stanje i isti red:
//!
//! ```compile_fail,E0599
//! let (_hall, messages) = arch_actor_model::actor::mailbox(4);
//! let second = messages.clone();
//! ```

pub mod actor;
pub mod lock_steps;
pub mod supervised;

#[cfg(test)]
mod tests {
    use super::{actor, lock_steps, supervised};
    use std::panic::{AssertUnwindSafe, catch_unwind};
    use std::sync::mpsc::{self, Receiver, RecvTimeoutError, SyncSender, TrySendError};
    use std::sync::{Arc, Barrier};
    use std::thread;
    use std::time::Duration;

    /// Granica čekanja: test koji je greškom zapeo padne, a ne visi.
    const LIMIT: Duration = Duration::from_secs(10);

    /// Zahtevi sa stranice: mesto 9 ne postoji.
    const PAGE: [(&str, usize); 5] = [
        ("ana", 3),
        ("bojan", 3),
        ("ceca", 9),
        ("dule", 5),
        ("ema", 1),
    ];

    fn word(answer: Result<bool, RecvTimeoutError>) -> &'static str {
        match answer {
            Ok(true) => "da",
            Ok(false) => "ne",
            Err(RecvTimeoutError::Disconnected) => "bez odgovora",
            Err(RecvTimeoutError::Timeout) => panic!("čeka zauvek"),
        }
    }

    /// Svi zahtevi stignu pre nego što akter počne, pa raspored niti ne
    /// utiče ni na redosled ni na to ko je zatekao pun sandučić.
    macro_rules! ask_all {
        ($hall:expr, $start:expr) => {{
            let hall = $hall;
            let asked: Vec<_> = PAGE
                .iter()
                .map(|&(name, seat)| hall.ask(seat, name))
                .collect();
            let worker = thread::spawn($start);
            let words: Vec<_> = asked
                .into_iter()
                .map(|a| a.map_or("gužva", |answer| word(answer.recv_timeout(LIMIT))))
                .collect();
            (hall, worker, words)
        }};
    }

    #[test]
    fn page_example_actor() {
        let (hall, messages) = actor::mailbox(4);
        let (hall, worker, words) = ask_all!(hall, move || actor::run(6, messages));
        assert_eq!(words, ["da", "ne", "bez odgovora", "bez odgovora", "gužva"]);
        assert!(worker.join().is_err());
        // Adresa postoji, a iza nje više nema nikoga.
        assert_eq!(hall.ask(1, "fema").unwrap_err(), actor::Busy);
    }

    #[test]
    fn page_example_supervised() {
        let (hall, messages) = supervised::mailbox(4);
        let (hall, worker, words) = ask_all!(hall, move || supervised::supervise(6, messages));
        assert_eq!(words, ["da", "ne", "bez odgovora", "da", "gužva"]);
        // Ista adresa radi i posle pada.
        let late = hall.ask(1, "ema").unwrap();
        assert_eq!(late.recv_timeout(LIMIT), Ok(true));
        drop(hall);
        let (seats, crashes) = worker.join().unwrap();
        assert_eq!(crashes, 1);
        let taken: Vec<_> = seats.iter().map(|s| s.as_deref().unwrap_or("")).collect();
        assert_eq!(taken, ["ema", "", "ana", "", "dule", ""]);
    }

    /// Dva šaltera, korak po korak: oba proveri, pa oba upiši.
    #[test]
    fn page_example_lock_steps() {
        let hall = lock_steps::Hall::new(6);
        assert!(hall.is_free(3) && hall.is_free(3));
        hall.take(3, "ana");
        hall.take(3, "bojan");
        assert_eq!(hall.owner(3).as_deref(), Some("bojan"));

        // Nepostojeće mesto obori nit dok drži bravu, i zatruje je.
        let hall = Arc::new(hall);
        for (name, seat) in [("ceca", 9), ("dule", 5), ("ema", 1)] {
            let shared = Arc::clone(&hall);
            let desk = thread::spawn(move || lock_steps::reserve(&shared, seat, name));
            assert!(desk.join().is_err());
        }
    }

    /// Isti redovi, bez preplitanja, rade tačno: zato greška promakne.
    #[test]
    fn lock_steps_are_fine_one_by_one() {
        let hall = lock_steps::Hall::new(6);
        assert!(lock_steps::reserve(&hall, 3, "ana"));
        assert!(!lock_steps::reserve(&hall, 3, "bojan"));
        assert_eq!(hall.owner(3).as_deref(), Some("ana"));
        assert_eq!(hall.owner(7), None);
    }

    /// Koliko god niti pitalo za isto mesto, dobije ga tačno jedna.
    #[test]
    fn one_winner_whatever_the_schedule() {
        let (hall, messages) = actor::mailbox(20);
        let worker = thread::spawn(move || actor::run(3, messages));
        let desks: Vec<_> = (0..20)
            .map(|i| {
                let hall = hall.clone();
                thread::spawn(move || {
                    let answer = hall.ask(2, &format!("kupac {i}")).unwrap();
                    answer.recv_timeout(LIMIT).unwrap()
                })
            })
            .collect();
        let won = desks.into_iter().map(|d| d.join().unwrap()).filter(|&w| w);
        assert_eq!(won.count(), 1);
        drop(hall);
        worker.join().unwrap();
    }

    /// Poruke koje su ostale u sandučiću nestanu sa akterom, i to pusti
    /// one koji čekaju, iako adresa i dalje postoji.
    #[test]
    fn dropped_mailbox_releases_waiters() {
        let (hall, messages) = actor::mailbox(2);
        let answer = hall.ask(1, "ana").unwrap();
        drop(messages);
        let got = answer.recv_timeout(LIMIT);
        assert_eq!(got, Err(RecvTimeoutError::Disconnected));
        assert!(hall.ask(1, "ana").is_err());
    }

    /// Ko odustane od čekanja ne obori aktera.
    #[test]
    fn impatient_client_is_harmless() {
        let (hall, messages) = actor::mailbox(4);
        drop(hall.ask(1, "ana").unwrap());
        let second = hall.ask(1, "bojan").unwrap();
        let worker = thread::spawn(move || actor::run(1, messages));
        assert_eq!(second.recv_timeout(LIMIT), Ok(false));
        drop(hall);
        worker.join().unwrap();
    }

    /// Pun sandučić: `try_send` odbije odmah, i vrati poruku.
    #[test]
    fn full_mailbox_refuses_at_once() {
        let (inbox, messages) = mpsc::sync_channel(2);
        assert_eq!(inbox.try_send(1), Ok(()));
        assert_eq!(inbox.try_send(2), Ok(()));
        assert_eq!(inbox.try_send(3), Err(TrySendError::Full(3)));
        assert_eq!(messages.recv(), Ok(1));
        assert_eq!(inbox.try_send(3), Ok(()));
    }

    /// Ponovo pokrenut sa praznom salom, akter bi prodao isto mesto dvaput.
    #[test]
    fn fresh_state_forgets_sold_seats() {
        let mut sold = 0;
        for _life in 0..2 {
            let (hall, messages) = actor::mailbox(2);
            let answer = hall.ask(3, "neko").unwrap();
            drop(hall);
            actor::run(6, messages);
            sold += u32::from(answer.recv_timeout(LIMIT).unwrap());
        }
        assert_eq!(sold, 2);
    }

    /// Pad usred izmene ostavi pola posla. Rad na kopiji ga ne ostavi.
    #[test]
    fn crash_in_the_middle_of_a_change() {
        // Koliko je slobodno, i ko sedi na mestu 9.
        type Books = (u32, Vec<Option<&'static str>>);
        fn write(books: &mut Books) {
            books.0 -= 1;
            books.1[8] = Some("ceca");
        }
        let mut books: Books = (6, vec![None; 6]);
        assert!(catch_unwind(AssertUnwindSafe(|| write(&mut books))).is_err());
        assert_eq!(books.0, 5);

        let books: Books = (6, vec![None; 6]);
        let mut draft = books.clone();
        assert!(catch_unwind(AssertUnwindSafe(|| write(&mut draft))).is_err());
        // Kopija se baci, a potvrđeno stanje je netaknuto.
        assert_eq!(books.0, 6);
    }

    /// Poruka za jednog od dva aktera koji se međusobno pitaju.
    enum Talk {
        Start,
        Question(mpsc::Sender<u32>),
    }

    /// Akter koji usred obrade pita drugog i čeka. `met` obezbeđuje da su
    /// oba usred obrade, a drugi susret da nijedan ne odustane pre drugog.
    fn waiting_actor(
        messages: Receiver<Talk>,
        other: SyncSender<Talk>,
        met: Arc<Barrier>,
    ) -> Result<u32, RecvTimeoutError> {
        let mut got = Ok(0);
        for _ in 0..2 {
            match messages.recv().unwrap() {
                Talk::Start => {
                    met.wait();
                    let (reply, answer) = mpsc::channel();
                    other.send(Talk::Question(reply)).unwrap();
                    got = answer.recv_timeout(Duration::from_millis(30));
                    met.wait();
                }
                Talk::Question(reply) => {
                    let _ = reply.send(7);
                }
            }
        }
        got
    }

    /// Zastoj: svako čeka odgovor, a pitanje mu stoji u sandučiću. Bez roka
    /// na čekanju ova dva aktera ne bi krenula nikad.
    #[test]
    fn two_actors_waiting_for_each_other() {
        let (to_a, box_a) = mpsc::sync_channel(4);
        let (to_b, box_b) = mpsc::sync_channel(4);
        to_a.send(Talk::Start).unwrap();
        to_b.send(Talk::Start).unwrap();
        let met = Arc::new(Barrier::new(2));
        let m = Arc::clone(&met);
        let a = thread::spawn(move || waiting_actor(box_a, to_b, m));
        let b = thread::spawn(move || waiting_actor(box_b, to_a, met));
        assert_eq!(a.join().unwrap(), Err(RecvTimeoutError::Timeout));
        assert_eq!(b.join().unwrap(), Err(RecvTimeoutError::Timeout));
    }

    /// Lek: odgovor stiže kao nova poruka, a akter u međuvremenu radi dalje.
    enum Mail {
        Start,
        Question(SyncSender<Mail>),
        Answer(u32),
    }

    fn patient_actor(
        messages: Receiver<Mail>,
        me: SyncSender<Mail>,
        other: SyncSender<Mail>,
        met: Arc<Barrier>,
    ) -> u32 {
        let mut got = 0;
        for _ in 0..3 {
            match messages.recv_timeout(LIMIT).expect("zastoj") {
                Mail::Start => {
                    // Isti raspored kao u zastoju: oba usred obrade.
                    met.wait();
                    other.send(Mail::Question(me.clone())).unwrap();
                }
                Mail::Question(back) => back.send(Mail::Answer(7)).unwrap(),
                Mail::Answer(n) => got = n,
            }
        }
        got
    }

    #[test]
    fn answers_as_messages_do_not_deadlock() {
        let (to_a, box_a) = mpsc::sync_channel(4);
        let (to_b, box_b) = mpsc::sync_channel(4);
        to_a.send(Mail::Start).unwrap();
        to_b.send(Mail::Start).unwrap();
        let met = Arc::new(Barrier::new(2));
        let (a, b, m) = (to_a.clone(), to_b.clone(), Arc::clone(&met));
        let first = thread::spawn(move || patient_actor(box_a, a, b, m));
        let second = thread::spawn(move || patient_actor(box_b, to_b, to_a, met));
        assert_eq!(first.join().unwrap(), 7);
        assert_eq!(second.join().unwrap(), 7);
    }
}
