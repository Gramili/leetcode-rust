/// Šta je bilo sa jednim pozivom kroz ceo lanac.
#[derive(Debug, PartialEq)]
pub struct Outcome {
    /// Sekunda u kojoj kupac dobije odgovor (`Ok`) ili grešku (`Err`).
    pub reply: Result<u32, u32>,
    /// Od kada do kada je radio svaki servis do kog je poziv stigao.
    pub spans: Vec<(u32, u32)>,
}

/// Korak jednog servisa: koliko obično traje, i koliko traje danas.
#[derive(Clone, Copy, Debug)]
pub struct Step {
    pub usual: u32,
    pub work: u32,
}

/// Uz poziv putuje `left`: koliko će kupac još čekati.
pub fn run(steps: &[Step], patience: u32) -> Outcome {
    let (mut now, mut left, mut spans) = (0, patience, vec![]);
    for step in steps {
        // Ako posao obično ne staje u ostatak, i ne počinje.
        if left < step.usual {
            let reply = Err(now);
            return Outcome { reply, spans };
        }
        // Procena može da omane, pa i započet posao staje na roku.
        let worked = step.work.min(left);
        spans.push((now, now + worked));
        now += worked;
        if worked < step.work {
            let reply = Err(now);
            return Outcome { reply, spans };
        }
        // Dalje se šalje samo ono što je ostalo.
        left -= worked;
    }
    let reply = Ok(now);
    Outcome { reply, spans }
}
