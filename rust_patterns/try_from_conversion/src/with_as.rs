/// Poruke jedna za drugom: bajt dužine, pa tekst. Nula na kraju.
pub fn encode(bodies: &[&str]) -> Vec<u8> {
    let mut out = Vec::new();
    for body in bodies {
        // Protokol ima jedan bajt za dužinu, a len() daje usize.
        out.push(body.len() as u8);
        out.extend_from_slice(body.as_bytes());
    }
    // Dužina nula čitaču znači da poruka više nema.
    out.push(0);
    out
}

/// Druga strana veze. Granice poruka zna samo iz bajtova dužine.
pub fn decode(mut stream: &[u8]) -> Vec<&[u8]> {
    let mut found = Vec::new();
    while let [length, rest @ ..] = stream {
        if *length == 0 {
            break;
        }
        // Obrnut smer uvek uspeva: svaki u8 staje u usize.
        let wanted = usize::from(*length);
        // Prekinut tok: uzima se koliko je ostalo.
        let (body, after) = rest.split_at(wanted.min(rest.len()));
        found.push(body);
        stream = after;
    }
    found
}
