use std::num::TryFromIntError;

/// Isti zapis, ali dužina koja ne staje u bajt prekida pakovanje.
pub fn encode(bodies: &[&str]) -> Result<Vec<u8>, TryFromIntError> {
    let mut out = Vec::new();
    for body in bodies {
        // Ok sa istim brojem, ili Err. Izmenjenog broja nema.
        let length = u8::try_from(body.len())?;
        out.push(length);
        out.extend_from_slice(body.as_bytes());
    }
    out.push(0);
    Ok(out)
}
