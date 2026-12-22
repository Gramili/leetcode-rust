//! Mediator (GoF, Behavioral): avioni i jedna pista. Svako pita svakoga,
//! pa kula kao posrednik, pa kula koja čita poruke iz kanala.

pub mod direct;
pub mod messages;
pub mod tower;

#[cfg(test)]
mod tests {
    use super::{direct, messages, tower};
    use std::cell::RefCell;

    /// Primer sa stranice: prvi avion nikog ne poznaje, pa slete dva.
    #[test]
    fn page_example() {
        let names = ["Roda", "Soko", "Galeb"];
        let events = ["Galeb traži", "Roda traži", "Soko traži", "Galeb gotov"];
        let good = "pista: Roda; čeka: Soko; najviše 1";
        assert_eq!(tower::run(&names, &events), good);
        assert_eq!(messages::run(&names, &events), good);
        assert_eq!(
            direct::run(&names, &events),
            "pista: Roda i Soko; čeka: ; najviše 2"
        );
    }

    fn all_events(mut visit: impl FnMut(&[&str])) {
        let kinds = [
            "A traži", "B traži", "C traži", "A gotov", "B gotov", "C gotov",
        ];
        for code in 0..6usize.pow(5) {
            let events: Vec<&str> = (0..5).map(|i| kinds[code / 6usize.pow(i) % 6]).collect();
            visit(&events);
        }
    }

    /// Svi nizovi od pet događaja: kula i poruke se slažu, i pista je uvek jedna.
    #[test]
    fn tower_agrees_with_messages() {
        let names = ["A", "B", "C"];
        all_events(|events| {
            let got = tower::run(&names, events);
            assert_eq!(got, messages::run(&names, events), "{events:?}");
            assert!(!got.ends_with("najviše 2"), "{events:?}");
        });
    }

    /// Bez posrednika radi tek kad postoji svih n(n−1) veza.
    #[test]
    fn full_mesh_is_correct_but_one_missing_link_is_not() {
        let names = ["A", "B", "C"];
        let mesh = |skip: Option<(usize, usize)>| {
            let mut planes = Vec::new();
            names.iter().for_each(|n| direct::join(&mut planes, n));
            for (i, plane) in planes.iter_mut().enumerate() {
                plane.peers = (0..3).filter(|&j| j != i && skip != Some((i, j))).collect();
            }
            planes
        };
        assert_eq!(mesh(None).iter().map(|p| p.peers.len()).sum::<usize>(), 6);
        all_events(|e| assert_eq!(direct::play(&mut mesh(None), e), tower::run(&names, e)));
        for i in 0..3 {
            for j in (0..3).filter(|&j| j != i) {
                let mut wrong = 0;
                all_events(|e| {
                    let got = direct::play(&mut mesh(Some((i, j))), e);
                    wrong += usize::from(got != tower::run(&names, e));
                });
                assert!(wrong > 0, "veza {i} {j}");
            }
        }
    }

    #[test]
    fn odd_events_change_nothing() {
        for run in [direct::run, tower::run, messages::run] {
            let events = ["B gotov", "B traži", "B traži", "X traži", "B"];
            assert_eq!(run(&["A", "B"], &events), "pista: B; čeka: ; najviše 1");
        }
    }

    /// Posle kule avion nema kome da se javi, ali program ne puca.
    #[test]
    fn plane_survives_its_tower() {
        let tower = std::rc::Rc::new(tower::Tower::default());
        let plane = tower.join("A");
        assert_eq!(std::rc::Rc::strong_count(&tower), 1);
        drop(tower);
        plane.request();
        assert!(plane.state.get() == tower::State::Away);
    }

    /// Zamka iz figure: poziv nazad dok je pozajmica otvorena.
    #[test]
    fn calling_back_during_a_borrow_fails() {
        let state = RefCell::new(vec!["A"]);
        let call_back = || state.try_borrow_mut().is_ok();
        let open = state.borrow_mut();
        assert!(!call_back());
        drop(open);
        assert!(call_back());
    }

    /// Poruke mogu da stižu i iz drugih niti; pravilo i dalje sprovodi jedna petlja.
    #[test]
    fn messages_from_threads() {
        use messages::{Message, Tower};
        let (sender, inbox) = std::sync::mpsc::channel();
        std::thread::scope(|scope| {
            for id in 0..4 {
                let sender = sender.clone();
                scope.spawn(move || sender.send(Message::Request(id)));
            }
        });
        drop(sender);
        let mut tower = Tower::default();
        inbox.into_iter().for_each(|m| tower.handle(m));
        assert!(tower.runway.is_some());
        assert_eq!(tower.queue.len(), 3);
    }
}
