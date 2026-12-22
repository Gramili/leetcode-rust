#[derive(Clone, Copy, PartialEq)]
pub enum State {
    Away,
    Waiting,
    Landing,
}

/// Avion sam pamti koga treba da pita pre sletanja.
pub struct Plane {
    pub name: String,
    pub state: State,
    /// Redni broj događaja u kome je zatražio pistu.
    asked: usize,
    pub peers: Vec<usize>,
}

/// Pilot koji stigne upozna sve koji su već u vazduhu.
pub fn join(planes: &mut Vec<Plane>, name: &str) {
    // Oni koji su već tu o novom ne saznaju ništa.
    let peers = (0..planes.len()).collect();
    planes.push(Plane {
        name: name.to_string(),
        state: State::Away,
        asked: 0,
        peers,
    });
}

pub fn request(planes: &mut [Plane], me: usize, now: usize) {
    if planes[me].state != State::Away {
        return;
    }
    let busy = planes[me]
        .peers
        .iter()
        .any(|&p| planes[p].state == State::Landing);
    planes[me].asked = now;
    planes[me].state = match busy {
        true => State::Waiting,
        false => State::Landing,
    };
}

pub fn done(planes: &mut [Plane], me: usize) {
    if planes[me].state != State::Landing {
        return;
    }
    planes[me].state = State::Away;
    // Pistu prepušta onome ko od poznatih najduže čeka.
    let known = planes[me].peers.iter().copied();
    let next = known
        .filter(|&p| planes[p].state == State::Waiting)
        .min_by_key(|&p| planes[p].asked);
    if let Some(next) = next {
        planes[next].state = State::Landing;
    }
}

/// Događaji su „ime traži“ i „ime gotov“.
pub fn run(names: &[&str], events: &[&str]) -> String {
    let mut planes = Vec::new();
    for name in names {
        join(&mut planes, name);
    }
    play(&mut planes, events)
}

pub fn play(planes: &mut [Plane], events: &[&str]) -> String {
    let mut most = 0;
    for (now, event) in events.iter().enumerate() {
        let (name, what) = event.split_once(' ').unwrap_or((event, ""));
        let Some(me) = planes.iter().position(|p| p.name == name) else {
            continue;
        };
        match what {
            "traži" => request(planes, me, now),
            "gotov" => done(planes, me),
            _ => {}
        }
        most = most.max(list(planes, State::Landing).len());
    }
    let landing = list(planes, State::Landing).join(" i ");
    let waiting = list(planes, State::Waiting).join(" i ");
    format!("pista: {landing}; čeka: {waiting}; najviše {most}")
}

fn list(planes: &[Plane], state: State) -> Vec<&str> {
    let hit = planes.iter().filter(|p| p.state == state);
    hit.map(|p| p.name.as_str()).collect()
}
