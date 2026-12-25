/// Šta je bilo sa jednim pozivom kroz ceo lanac.
#[derive(Debug, PartialEq)]
pub struct Outcome {
    /// Sekunda u kojoj kupac dobije odgovor (`Ok`) ili grešku (`Err`).
    pub reply: Result<u32, u32>,
    /// Od kada do kada je radio svaki servis do kog je poziv stigao.
    pub spans: Vec<(u32, u32)>,
}

/// Deo koji pripada servisu na dubini `depth`: ceo, 3/4, 1/2, 1/4.
pub fn share(patience: u32, depth: usize, chain: usize) -> u32 {
    patience * (chain - depth) as u32 / chain as u32
}

/// Što je servis dublje, rok mu je kraći. Delovi su upisani unapred.
pub fn run(works: &[u32], patience: u32) -> Outcome {
    let (mut now, mut spans, mut finished) = (0, vec![], true);
    // Kad prvi u lancu odustane; greška tada ide do kupca.
    let mut gives_up = u32::MAX;
    for (depth, work) in works.iter().enumerate() {
        let stop = now + share(patience, depth, works.len());
        gives_up = gives_up.min(stop);
        let end = now + work;
        spans.push((now, end.min(stop)));
        if end > stop {
            finished = false;
            break;
        }
        now = end;
    }
    let reply = match finished && now <= gives_up {
        true => Ok(now),
        false => Err(gives_up),
    };
    Outcome { reply, spans }
}
